// routes/mentor.js
const express = require("express");
const router  = express.Router();
const Rating  = require("../models/Rating");

let mentorCtrl = {};
try { mentorCtrl = require("../controllers/mentorController"); }
catch (e) { console.error("❌ mentorController missing:", e.message); }

let protect = (req, res, next) => next();
let authorize = () => (req, res, next) => next();
try {
  const m = require("../middleware/auth");
  if (typeof m.protect  === "function") protect  = m.protect;
  if (typeof m.authorize === "function") authorize = m.authorize;
} catch (e) {}

let upload = { single: () => (req, res, next) => next() };
try { upload = require("../middleware/upload"); } catch (e) {}

const safe = (fn) => typeof fn === "function" ? fn
  : (req, res) => res.status(501).json({ success: false, message: "Not implemented" });

router.get("/",    protect, safe(mentorCtrl.getAllMentors));
router.get("/me/dashboard",                  protect, authorize("mentor"), safe(mentorCtrl.getMentorDashboard));
router.put("/me/availability",               protect, authorize("mentor"), safe(mentorCtrl.updateAvailability));
router.get("/me/student-results/:studentId", protect, authorize("mentor"), safe(mentorCtrl.getStudentResults));
router.post("/me/upload-document",           protect, authorize("mentor"), upload.single("document"), safe(mentorCtrl.uploadDocument));

// GET /api/mentor/me/ratings
router.get("/me/ratings", protect, authorize("mentor"), async (req, res) => {
  try {
    const ratings = await Rating.find({ mentorName: req.user.name })
      .sort({ createdAt: -1 })
      .populate("student", "name email role");
    res.json({ success: true, ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/:id", protect, safe(mentorCtrl.getMentorProfile));

module.exports = router;