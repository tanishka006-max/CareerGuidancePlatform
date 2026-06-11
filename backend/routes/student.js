// backend/routes/student.js
const express  = require("express");
const router   = express.Router();
const Booking  = require("../models/Booking");
const Rating   = require("../models/Rating");
const { protect } = require("../middleware/auth");

let studentCtrl = {};
try { studentCtrl = require("../controllers/studentController"); }
catch (e) { console.error("❌ studentController missing:", e.message); }

const safe = (fn) => typeof fn === "function" ? fn
  : (req, res) => res.status(501).json({ success: false, message: "Not implemented" });

router.use(protect);

// ── Existing routes ───────────────────────────────────────────
router.get("/dashboard",         safe(studentCtrl.getDashboard));
router.get("/profile",           safe(studentCtrl.getProfile));
router.put("/roadmap-progress",  safe(studentCtrl.updateRoadmapProgress));
router.put("/bookmarks/:postId", safe(studentCtrl.toggleBookmark));

// ── Booking routes ────────────────────────────────────────────

router.post("/bookings", async (req, res) => {
  try {
    const { mentorId, mentorName, mentorRole, date, time, topic, price, status, studentName } = req.body;
    if (!mentorName || !date || !time)
      return res.status(400).json({ success: false, message: "mentorName, date and time are required." });
    const booking = await Booking.create({
      student: req.user._id,
      mentorId:    mentorId    || 0,
      mentorName,
      mentorRole:  mentorRole  || "",
      date, time,
      topic:       topic       || "General Guidance",
      price:       price       || "",
      status:      status      || "confirmed",
      studentName: studentName || req.user.name || "",
    });
    console.log(`✅ Booking saved: ${booking._id} | Student: ${req.user.name} | Mentor: ${mentorName}`);
    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error("❌ Booking error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/bookings/:id/cancel", async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, student: req.user._id },
      { status: "cancelled" },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Rating routes ─────────────────────────────────────────────

router.post("/ratings", async (req, res) => {
  try {
    const { bookingId, mentorName, mentorId, rating, review, tags } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });

    const ratingDoc = await Rating.create({
      student:    req.user._id,
      studentName:req.user.name || "",
      bookingId:  bookingId || null,
      mentorName: mentorName || "",
      mentorId:   mentorId   || 0,
      rating,
      review:     review || "",
      tags:       tags   || [],
    });
    console.log(`✅ Rating saved: ${ratingDoc._id} | ${req.user.name} rated ${mentorName} → ${rating}★`);
    res.status(201).json({ success: true, rating: ratingDoc });
  } catch (err) {
    console.error("❌ Rating error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/ratings", async (req, res) => {
  try {
    const ratings = await Rating.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;