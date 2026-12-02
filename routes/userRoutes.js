import express from "express";
import { randomBytes } from "node:crypto";

import { User } from "../models/index.js";
import { signToken } from "../utils/auth.js";
import passport from "../config/passport.js";

// Initialize the user router
const router = express.Router();

// POST /api/users/register
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Username, email, and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "A user with this email already exists."
            });
        }

        const user = await User.create({
            username: username.trim(),
            email: normalizedEmail,
            password
        });

        return res.status(201).json({
            message: "User registered successfully!",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid registration information."
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A user with this email already exists."
            });
        }

        console.error("Registration error:", error.name);

        return res.status(500).json({
            message: "Unable to register user."
        });
    }
});

// POST /api/users/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Valid email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || !(await user.isCorrectPassword(password))) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = signToken(user);

        return res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Login error:", error.name);

        return res.status(500).json({
            message: "Unable to log in."
        });
    }
});

// Reusable response for successful GitHub authentication
const sendGitHubLogin = (req, res, user) => {
    const token = signToken(user);

    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Unable to complete authentication."
            });
        }

        res.clearCookie("connect.sid");
        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            message: "GitHub login successful!",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                githubId: user.githubId
            }
        });
    });
};

// GET /api/users/auth/github
// Redirect the user to GitHub
router.get(
    "/auth/github",
    passport.authenticate("github", {
        session: false,
        scope: ["user:email"]
    })
);

// GET /api/users/auth/github/callback
// Complete GitHub authentication
router.get("/auth/github/callback", (req, res, next) => {
    passport.authenticate(
        "github",
        { session: false },
        (error, user, info) => {
            if (error) {
                console.error("GitHub OAuth error:", error.name);

                return res.status(500).json({
                    message: "GitHub authentication failed."
                });
            }

            // Handle an existing local account
            if (info?.linkRequired) {
                const csrfToken = randomBytes(32).toString("hex");

                req.session.pendingLink = {
                    userId: info.userId,
                    githubId: info.githubId,
                    csrfToken,
                    expiresAt: Date.now() + 300000
                };

                res.set("Cache-Control", "no-store");

                return res.status(200).send(`
                    <h1>Link your GitHub account</h1>
                    <p>
                        An existing local account uses this email.
                        Enter your portal password to link accounts.
                    </p>

                    <form method="POST"
                        action="/api/users/auth/github/link">

                        <input type="hidden" name="csrfToken"
                            value="${csrfToken}">

                        <label>Portal password:</label>

                        <input type="password" name="password"
                            required autocomplete="current-password">

                        <button type="submit">Link Account</button>
                    </form>
                `);
            }

            if (!user) {
                return res.status(401).json({
                    message: "GitHub authentication was unsuccessful."
                });
            }

            return sendGitHubLogin(req, res, user);
        }
    )(req, res, next);
});

// POST /api/users/auth/github/link
// Securely link GitHub to an existing local account
router.post("/auth/github/link", async (req, res) => {
    try {
        const pending = req.session.pendingLink;
        const { password, csrfToken } = req.body;

        if (
            !pending ||
            Date.now() > pending.expiresAt ||
            csrfToken !== pending.csrfToken
        ) {
            return res.status(403).json({
                message: "Invalid or expired account-linking request."
            });
        }

        // Make the linking request single-use
        delete req.session.pendingLink;

        if (
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "A valid password is required."
            });
        }

        const user = await User.findById(
            pending.userId
        ).select("+password");

        if (!user || !(await user.isCorrectPassword(password))) {
            return res.status(401).json({
                message: "Incorrect local account password."
            });
        }

        // Link only if the account has no existing GitHub ID
        const linkedUser = await User.findOneAndUpdate(
            {
                _id: pending.userId,
                githubId: { $exists: false }
            },
            {
                $set: { githubId: pending.githubId }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!linkedUser) {
            return res.status(409).json({
                message: "Unable to link this account."
            });
        }

        return sendGitHubLogin(req, res, linkedUser);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "GitHub account is already linked."
            });
        }

        console.error("Account linking error:", error.name);

        return res.status(500).json({
            message: "Unable to link GitHub account."
        });
    }
});

export default router;
