const express = require("express");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const router = express.Router();

router.post("/login", async (req, res) => {
  let { username, password } = req.body;

  // ✅ Trim username & password to remove extra spaces
  username = username.trim();
  password = password.trim();

  console.log("🔍 Checking username:", `"${username}"`);  // Log username for debugging

  try {
    const admin = await Admin.findOne({ username });

    if (!admin) {
      console.log("❌ Admin not found in DB");
      return res.status(400).json({ message: "❌ Invalid Credentials" });
    }

    console.log("✅ Admin found:", admin);

    if (admin.password !== password) {
      console.log("❌ Incorrect password");
      return res.status(400).json({ message: "❌ Invalid Credentials" });
    }

    console.log("✅ Password matched, generating token...");

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token });

  } catch (error) {
    console.error("❌ Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});


module.exports = router;
