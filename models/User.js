import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";

// Define the User schema
const userSchema = new Schema(
    {
        username: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please enter a valid email address."
            ]
        },

        password: {
            type: String,
            minlength: 8,
            select: false,
            required: function () {
                return !this.githubId;
            },
            validate: {
                validator: function (password) {
                    return Buffer.byteLength(password, "utf8") <= 72;
                },
                message: "Password must not exceed 72 bytes."
            }
        },

        githubId: {
            type: String,
            unique: true,
            sparse: true
        }
    },
    {
        timestamps: true,
        toJSON: {
            transform: function (doc, ret) {
                delete ret.password;
                return ret;
            }
        }
    }
);

// Hash the password before saving the user
userSchema.pre("save", async function () {
    if (this.isModified("password") && this.password) {
        const saltRounds = 10;

        this.password = await bcrypt.hash(
            this.password,
            saltRounds
        );
    }
});

// Compare the supplied password with the stored password
userSchema.methods.isCorrectPassword = async function (password) {
    if (!this.password) {
        return false;
    }

    return bcrypt.compare(password, this.password);
};

// Create the User model
const User = model("User", userSchema);

export default User;
