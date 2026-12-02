import express from "express";
import mongoose from "mongoose";

import { Bookmark } from "../models/index.js";
import { authMiddleware } from "../utils/auth.js";

// Initialize the bookmark router
const router = express.Router();

// Protect all bookmark endpoints
router.use(authMiddleware);

// Validate bookmark IDs and verify resource ownership
const checkOwnership = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid bookmark ID."
            });
        }

        const bookmark = await Bookmark.findById(id);

        if (!bookmark) {
            return res.status(404).json({
                message: "Bookmark not found."
            });
        }

        // Verify that the authenticated user owns the bookmark
        if (bookmark.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not authorized to access this bookmark."
            });
        }

        // Make the bookmark available to the next route handler
        req.bookmark = bookmark;

        next();
    } catch (error) {
        console.error("Ownership error:", error.name);

        return res.status(500).json({
            message: "Unable to verify bookmark ownership."
        });
    }
};

// POST /api/bookmarks
// Create a new bookmark
router.post("/", async (req, res) => {
    try {
        const { title, url, description } = req.body;

        const bookmark = await Bookmark.create({
            title,
            url,
            description,
            user: req.user._id
        });

        return res.status(201).json(bookmark);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Valid bookmark information is required."
            });
        }

        console.error("Create bookmark error:", error.name);

        return res.status(500).json({
            message: "Unable to create bookmark."
        });
    }
});

// GET /api/bookmarks
// Retrieve only the authenticated user's bookmarks
router.get("/", async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({
            user: req.user._id
        });

        return res.status(200).json(bookmarks);
    } catch (error) {
        console.error("Get bookmarks error:", error.name);

        return res.status(500).json({
            message: "Unable to retrieve bookmarks."
        });
    }
});

// GET /api/bookmarks/:id
// Retrieve one bookmark owned by the authenticated user
router.get("/:id", checkOwnership, (req, res) => {
    return res.status(200).json(req.bookmark);
});

// PUT /api/bookmarks/:id
// Update a bookmark owned by the authenticated user
router.put("/:id", checkOwnership, async (req, res) => {
    try {
        const { title, url, description } = req.body;

        // Allow only approved fields to be updated
        if (title !== undefined) {
            req.bookmark.title = title;
        }

        if (url !== undefined) {
            req.bookmark.url = url;
        }

        if (description !== undefined) {
            req.bookmark.description = description;
        }

        const updatedBookmark = await req.bookmark.save();

        return res.status(200).json(updatedBookmark);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid bookmark information."
            });
        }

        console.error("Update bookmark error:", error.name);

        return res.status(500).json({
            message: "Unable to update bookmark."
        });
    }
});

// DELETE /api/bookmarks/:id
// Delete a bookmark owned by the authenticated user
router.delete("/:id", checkOwnership, async (req, res) => {
    try {
        await req.bookmark.deleteOne();

        return res.status(200).json({
            message: "Bookmark deleted!"
        });
    } catch (error) {
        console.error("Delete bookmark error:", error.name);

        return res.status(500).json({
            message: "Unable to delete bookmark."
        });
    }
});

export default router;
