const mongoose = require("mongoose");
const Admin = require("./models/Admin"); // ✅ Use './' instead of '../'
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI, { dbName: "admincredential" }) // ✅ Connecting to 'test' DB
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

const createAdmin = async () => {
  try {
    const newAdmin = new Admin({
      username: "sharrnya.19@gmail.com",
      password: "sharrnya@12", 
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
