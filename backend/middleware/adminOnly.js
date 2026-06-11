// backend/middleware/adminOnly.js
// Use this middleware on any route that should be admin-only

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

const ADMIN_EMAIL = "admin@gmail.com";

exports.protect = async (req, res, next) => {
  try {
    const auth  = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer "))
      return res.status(401).json({ success: false, message: "Not authorized. No token." });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_change_me");

    const user = await User.findById(decoded.id);
    if (!user)
      return res.status(401).json({ success: false, message: "User not found." });

    // Must be admin role AND the specific admin email
    if (user.role !== "admin" || user.email !== ADMIN_EMAIL)
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: "Invalid token." });
  }
};