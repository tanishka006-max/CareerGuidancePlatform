const express = require("express");
const router = express.Router();

const Rating = require("../models/Rating");

let protect = (req, res, next) => next();
let authorize = () => (req, res, next) => next();
try {
  const m = require("../middleware/auth");
  if (typeof m.protect === "function") protect = m.protect;
  if (typeof m.authorize === "function") authorize = m.authorize;
} catch (e) {}

// GET /api/ratings/me (student)
router.get("/me", protect, authorize("student"), async (req, res) => {
  try {
    const ratings = await Rating.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/ratings/mentor (mentor)
router.get("/mentor", protect, authorize("mentor"), async (req, res) => {
  try {
    const ratings = await Rating.find({ mentorName: req.user.name })
      .sort({ createdAt: -1 })
      .populate("student", "name email role");
    res.json({ success: true, ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/ratings (admin-only bulk create not supported)
router.post("/", protect, async (req, res) => {
  res.status(400).json({
    success: false,
    message: "Use /api/student/bookings/:id/rating to submit a rating.",
  });
});

module.exports = router;
