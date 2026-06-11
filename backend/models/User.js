// models/User.js
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const jwt      = require("jsonwebtoken");

const UserSchema = new mongoose.Schema(
  {
    name:     { type: String, required: [true, "Name is required"], trim: true },
    email:    { type: String, required: [true, "Email is required"], unique: true,
                lowercase: true, match: [/^\S+@\S+\.\S+$/, "Enter a valid email"] },
    password: { type: String, required: [true, "Password is required"], select: false },
    role:     { type: String, enum: ["student", "mentor", "admin"], default: "student" },
    avatar:   { type: String, default: "" },

    // ── Student ────────────────────────────────────────────────
    education:       { type: String, default: "" },
    interests:       { type: String, default: "" },
    careerGoals:     { type: String, default: "" },
    resumeUrl:       { type: String, default: "" },
    skills:          [{ type: String }],
    quizScore:       { type: Number, default: null },
    quizResults:     { type: mongoose.Schema.Types.Mixed, default: null },
    bookmarks:       [{ type: mongoose.Schema.Types.ObjectId, ref: "Blog" }],
    roadmapPath:     { type: String, default: "" },
    roadmapProgress: { type: Number, default: 0 },

    // ── Mentor ─────────────────────────────────────────────────
    expertise:      { type: String, default: "" },
    linkedinUrl:    { type: String, default: "" },
    certifications: { type: String, default: "" },
    experience:     { type: String, default: "" },
    bio:            { type: String, default: "" },
    languages:      [{ type: String }],
    industry:       { type: String, default: "" },
    hourlyRate:     { type: Number, default: 0 },
    availability:   { type: mongoose.Schema.Types.Mixed, default: {} },

    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", null],
      default: null,
    },
    documents:     [{ name: String, url: String, uploadedAt: Date }],
    averageRating: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    totalReviews:  { type: Number, default: 0 },

    // ── Account status ─────────────────────────────────────────
    status:     { type: String, enum: ["active", "suspended", "banned"], default: "active" },
    violations: { type: Number, default: 0 },

    // ── OTP / MFA ──────────────────────────────────────────────
    otp:        { type: String,  select: false },
    otpExpires: { type: Date,    select: false },
    mfaEnabled: { type: Boolean, default: true },

    pushNotificationsEnabled:  { type: Boolean, default: true },
    emailNotificationsEnabled: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

// Hash password before save
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Sign JWT
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET || "fallback_secret",
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

module.exports = mongoose.model("User", UserSchema);