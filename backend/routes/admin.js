// backend/routes/admin.js
const express   = require("express");
const router    = express.Router();
const User      = require("../models/User");
const Category  = require("../models/Category");
const adminOnly = require("../middleware/adminOnly");

// ── User routes ───────────────────────────────────────────────

router.get("/users", adminOnly.protect, async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } }).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/users/:id", adminOnly.protect, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "User deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/users/:id/status", adminOnly.protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["active", "suspended", "banned"].includes(status))
      return res.status(400).json({ success: false, message: "Invalid status." });
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select("-password");
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Category routes ───────────────────────────────────────────

router.get("/categories", adminOnly.protect, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/categories", adminOnly.protect, async (req, res) => {
  try {
    const { name, desc, skills } = req.body;
    if (!name?.trim())
      return res.status(400).json({ success: false, message: "Category name is required." });
    const exists = await Category.findOne({ name: name.trim() });
    if (exists)
      return res.status(400).json({ success: false, message: "Category already exists." });
    const category = await Category.create({ name: name.trim(), desc: desc || "", skills: skills || [] });
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/categories/:id", adminOnly.protect, async (req, res) => {
  try {
    const { name, desc, skills } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name: name?.trim(), desc, skills: skills || [] },
      { new: true }
    );
    if (!category)
      return res.status(404).json({ success: false, message: "Category not found." });
    res.json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/categories/:id", adminOnly.protect, async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Category deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;