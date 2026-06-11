// backend/controllers/authController.js
const User   = require("../models/User");
const jwt    = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const ADMIN_EMAIL = "admin@gmail.com";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || "careerbridge_super_secret_key_2024", { expiresIn: "7d" });

const userPayload = (user) => ({
  id:             user._id,
  name:           user.name,
  email:          user.email,
  role:           user.role,
  education:      user.education      || "",
  interests:      user.interests      || "",
  careerGoals:    user.careerGoals    || "",
  expertise:      user.expertise      || "",
  experience:     user.experience     || "",
  linkedinUrl:    user.linkedinUrl    || "",
  certifications: user.certifications || "",
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, education, interests, careerGoals, expertise, linkedinUrl, certifications, experience } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: "Name, email and password are required." });

    if ((role && role === "admin") || email.toLowerCase() === ADMIN_EMAIL)
      return res.status(403).json({ success: false, message: "This email is not allowed for registration." });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists)
      return res.status(400).json({ success: false, message: "Email already registered. Please sign in." });

    const user = await User.create({
      name, email: email.toLowerCase(), password,
      role: role === "admin" ? "student" : (role || "student"),
      education, interests, careerGoals, expertise, linkedinUrl, certifications, experience,
    });

    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: userPayload(user) });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required." });

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user)
      return res.status(401).json({ success: false, message: "Invalid email or password." });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ success: false, message: "Invalid email or password." });

    if (user.role === "admin" && user.email !== ADMIN_EMAIL)
      return res.status(403).json({ success: false, message: "Unauthorized." });

    const token = signToken(user._id);
    res.json({ success: true, token, user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id);
    res.json({ success: true, user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyOTP     = async (req, res) => res.status(501).json({ success: false, message: "OTP not implemented." });

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id || req.user.id, req.body, { new: true });
    res.json({ success: true, user: userPayload(user) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user  = await User.findById(req.user._id || req.user.id).select("+password");
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match)
      return res.status(400).json({ success: false, message: "Current password is incorrect." });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: "Password updated." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};