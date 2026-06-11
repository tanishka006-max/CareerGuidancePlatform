const express = require("express");
const router = express.Router();
const Category = require("../models/Category");

let protect = (req, res, next) => next();
let authorize = () => (req, res, next) => next();
try {
  const m = require("../middleware/auth");
  if (typeof m.protect === "function") protect = m.protect;
  if (typeof m.authorize === "function") authorize = m.authorize;
} catch (e) {}

// GET /api/categories (public)
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/categories (admin)
router.post("/", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, skills, desc } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: "name is required." });
    }
    const doc = await Category.create({
      name: String(name).trim(),
      skills: Array.isArray(skills) ? skills.map(s => String(s).trim()).filter(Boolean) : [],
      desc: desc ? String(desc) : "",
    });
    res.status(201).json({ success: true, category: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/categories/:id (admin)
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, skills, desc } = req.body || {};
    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (skills !== undefined) update.skills = Array.isArray(skills) ? skills.map(s => String(s).trim()).filter(Boolean) : [];
    if (desc !== undefined) update.desc = desc ? String(desc) : "";

    const doc = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: "Category not found." });
    res.json({ success: true, category: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/categories/:id (admin)
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const doc = await Category.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: "Category not found." });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
