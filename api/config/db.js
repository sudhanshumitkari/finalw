const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

// ✅ Validate Required ENV Variables
if (!process.env.MONGO_URI) {
  console.error("❌ ERROR: MONGO_URI is missing from .env file!");
  process.exit(1); // Stop execution if missing
}

const MONGO_URI = process.env.MONGO_URI;

// ✅ MongoDB Connection Options
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  keepAlive: true,
  maxPoolSize: 20, // ✅ Increased for better handling of concurrent requests
  serverSelectionTimeoutMS: 5000, // ✅ Prevents hanging connections
  socketTimeoutMS: 45000, // ✅ Ensures stable long-running connections
  autoIndex: process.env.NODE_ENV !== "production", // ✅ Disable autoIndex in production for performance
};

// ✅ Enable Strict Query Mode (Ensures Mongoose follows schema rules)
mongoose.set("strictQuery", true);

// ✅ Function to Connect to MongoDB with Retry Logic
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI, options);
    console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error("❌ Initial MongoDB Connection Error:", error.message);
    console.warn("🔄 Retrying connection in 5 seconds...");
    setTimeout(connectDB, 5000); // 🔄 Retry Connection in 5 Seconds
  }
};

// ✅ Start Connection
connectDB();

// ✅ Handle MongoDB Errors & Reconnection
mongoose.connection.on("disconnected", () => {
  console.warn("⚠️ MongoDB Disconnected! Attempting Reconnect...");
  setTimeout(connectDB, 5000);
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB Runtime Error:", err.message);
});

module.exports = mongoose;
