import "dotenv/config";
import passport from "passport";
import { Strategy as GitHubStrategy } from "passport-github2";

import { User } from "../models/index.js";

// Configure GitHub OAuth authentication
passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
            scope: ["user:email"],
            state: true
        },

        async (accessToken, refreshToken, profile, done) => {
            try {
                const githubId = String(profile.id);

                // Check whether this GitHub user already exists
                let user = await User.findOne({ githubId });

                if (user) {
                    return done(null, user);
                }

                // Retrieve verified email addresses from GitHub
                const response = await fetch(
                    "https://api.github.com/user/emails",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            Accept: "application/vnd.github+json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "Unable to retrieve GitHub email."
                    );
                }

                const emails = await response.json();

                const verifiedEmail = emails.find(
                    (email) => email.primary && email.verified
                ) || emails.find(
                    (email) => email.verified
                );

                if (!verifiedEmail) {
                    return done(null, false, {
                        message: "A verified GitHub email is required."
                    });
                }

                const email = verifiedEmail.email
                    .trim()
                    .toLowerCase();

                // Check for an existing local account
                user = await User.findOne({ email });

                if (user) {
                    // Require proof of local account ownership
                    if (user.githubId) {
                        return done(null, false, {
                            message: "Account linking conflict."
                        });
                    }

                    return done(null, false, {
                        linkRequired: true,
                        userId: String(user._id),
                        githubId
                    });
                }

                // Create a new GitHub-authenticated user
                user = await User.create({
                    username:
                        profile.username ||
                        profile.displayName ||
                        "GitHub User",
                    email,
                    githubId
                });

                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    )
);

export default passport;
