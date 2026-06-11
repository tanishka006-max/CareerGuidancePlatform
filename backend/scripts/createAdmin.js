// backend/scripts/createAdmin.js
// Run this ONCE: node scripts/createAdmin.js
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/career_guidance_platform";

const UserSchema = new mongoose.Schema({
  name:     String,
  email:    { type: String, unique: true, lowercase: true },
  password: String,
  role:     { type: String, default: "student" },
}, { timestamps: true });

const User = mongoose.model("User", UserSchema);

async function createAdmin() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ MongoDB connected");

  // Remove any existing admin
  await User.deleteMany({ role: "admin" });

  const hashed = await bcrypt.hash("Admin@1234", 12);
  await User.create({
    name:     "Admin",
    email:    "admin@gmail.com",
    password: hashed,
    role:     "admin",
  });

  console.log("✅ Admin created successfully!");
  console.log("   Email:    admin@gmail.com");
  console.log("   Password: Admin@1234");
  mongoose.disconnect();
}

createAdmin().catch(err => {
  console.error("❌ Error:", err.message);
  mongoose.disconnect();
});