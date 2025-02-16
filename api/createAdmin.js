const mongoose = require("mongoose");
const Admin = require("./models/Admin"); // ✅ Use './' instead of '../'
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI, { dbName: "test" }) // ✅ Connecting to 'test' DB
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

const createAdmin = async () => {
  try {
    const newAdmin = new Admin({
      username: "admin",
      password: "admin123", // No Hashing (Consider hashing for security)
    });

    await newAdmin.save();
    console.log("✅ Admin Created Successfully in 'admins' collection");
    process.exit();
  } catch (error) {
    console.error("❌ Error Creating Admin:", error);
    process.exit(1);
  }
};

createAdmin();
