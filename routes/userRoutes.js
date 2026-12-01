import express from "express";

import { User } from "../models/index.js";
import { signToken } from "../utils/auth.js";

// Initialize the user router
const router = express.Router();

// POST /api/users/register
// Register a new local user
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate required fields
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

        // Check whether the email already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "A user with this email already exists."
            });
        }

        // Create the user
        // The User model hashes the password before saving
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
// Authenticate a local user and return a JWT
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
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

        // Find the user by email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        // Verify the user and password
        if (!user || !(await user.isCorrectPassword(password))) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Generate the JWT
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

export default router;
