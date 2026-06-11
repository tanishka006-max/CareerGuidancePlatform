// routes/auth.js
const express = require("express");
const router  = express.Router();

// Safe imports — server won't crash even if files are missing
let authCtrl = {};
try { authCtrl = require("../controllers/authController"); }
catch (e) { console.error("❌ authController missing:", e.message); }

let protect = (req, res, next) => next();
try {
  const m = require("../middleware/auth");
  if (typeof m.protect === "function") protect = m.protect;
} catch (e) { console.error("❌ auth middleware missing:", e.message); }

// Wraps any handler — prevents "argument must be a function" crash
const safe = (fn) => typeof fn === "function" ? fn
  : (req, res) => res.status(501).json({ success: false, message: "Not implemented" });

router.post("/register",       safe(authCtrl.register));
router.post("/login",          safe(authCtrl.login));
router.post("/verify-otp",     safe(authCtrl.verifyOTP));
router.get("/me",              protect, safe(authCtrl.getMe));
router.put("/update-profile",  protect, safe(authCtrl.updateProfile));
router.put("/change-password", protect, safe(authCtrl.changePassword));

module.exports = router;