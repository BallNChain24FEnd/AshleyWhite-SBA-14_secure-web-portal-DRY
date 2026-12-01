import mongoose from "mongoose";

// Connect the application to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Successfully connected to MongoDB!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

export default connectDB;
