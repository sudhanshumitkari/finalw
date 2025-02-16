const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.header("Authorization");

  if (!token) {
    return res.status(401).json({ message: "🚫 Access Denied: Please log in" });
  }

  try {
    const cleanToken = token.startsWith("Bearer ") ? token.split(" ")[1] : token;
    const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
    req.admin = verified;
    next();
  } catch (error) {
    res.status(403).json({ message: "❌ Invalid or Expired Token" });
  }
};zz

module.exports = auth;
