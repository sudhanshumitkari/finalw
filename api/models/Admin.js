const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true }, // ✅ Ensure lowercase
  password: { type: String, required: true }
});

// ✅ Explicitly use the "login" collection
const Admin = mongoose.model("Admin", adminSchema, "login");

module.exports = Admin;


