const mongoose = require("mongoose");

const connectDB = async () => {
    const primaryUri =
        process.env.MONGODB_URI ||
        process.env.MONGO_URI ||
        "mongodb://127.0.0.1:27017/RBTChatLocal";
    
    console.log("Connecting to MongoDB:", primaryUri);
    try {
        await mongoose.connect(primaryUri, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 5000,
        });

        console.log("✅ MongoDB Connected Successfully");
    } catch (error) {
        console.warn("⚠️ Primary MongoDB connection failed:", error.message);
        const fallbackUri = "mongodb://127.0.0.1:27017/RBTChatLocal";
        if (primaryUri !== fallbackUri) {
            try {
                console.log("Attempting fallback to local MongoDB:", fallbackUri);
                await mongoose.connect(fallbackUri, {
                    serverSelectionTimeoutMS: 5000,
                    socketTimeoutMS: 5000,
                });
                console.log("✅ Fallback to local MongoDB connected successfully");
            } catch (fallbackErr) {
                console.error("❌ Fallback MongoDB connection failed:", fallbackErr.message);
            }
        }
    }
};

module.exports = connectDB;
