import { Schema, model } from "mongoose";

// Define the Bookmark schema
const bookmarkSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        url: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator: function (value) {
                    try {
                        const url = new URL(value);

                        return (
                            url.protocol === "http:" ||
                            url.protocol === "https:"
                        );
                    } catch {
                        return false;
                    }
                },
                message: "Please enter a valid HTTP or HTTPS URL."
            }
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            immutable: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

// Create the Bookmark model
const Bookmark = model("Bookmark", bookmarkSchema);

export default Bookmark;
