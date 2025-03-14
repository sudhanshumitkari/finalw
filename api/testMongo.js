const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config(); // Load environment variables

async function testMongoConnection() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("✅ Connected to MongoDB Atlas Successfully!");
    } catch (error) {
        console.error("❌ MongoDB Connection Failed:", error.message);
    } finally {
        mongoose.connection.close(); // Close connection after testing
    }
}

testMongoConnection();

