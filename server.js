import "dotenv/config";
import express from "express";
import session from "express-session";

import connectDB from "./config/connection.js";
import { User, Bookmark } from "./models/index.js";
import passport from "./config/passport.js";
import userRoutes from "./routes/userRoutes.js";
import bookmarkRoutes from "./routes/bookmarkRoutes.js";

// Initialize the Express application
const app = express();

const PORT = process.env.PORT || 3020;

// Apply Express middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Temporary session for OAuth state validation
app.use(
    session({
        secret: process.env.JWT_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            maxAge: 10 * 60 * 1000
        }
    })
);

// Initialize Passport
app.use(passport.initialize());

// Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Innovate Inc. Secure Web Portal!",
        status: "Server is running"
    });
});

// User authentication routes
app.use("/api/users", userRoutes);

// Secure bookmark routes
app.use("/api/bookmarks", bookmarkRoutes);

// Connect to MongoDB before starting the server
const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is required.");
    }

    await connectDB();

    // Ensure database models and indexes are initialized
    await Promise.all([
        User.init(),
        Bookmark.init()
    ]);

    app.listen(PORT, () => {
        console.log(
            `Server running on port: http://localhost:${PORT}`
        );
    });
};

startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});
