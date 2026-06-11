const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const dotenv   = require("dotenv");

dotenv.config();
const app = express();

// ── CORS — allow both port 3000 and 3001 ─────────────────────
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

// ── MongoDB ───────────────────────────────────────────────────
mongoose.connect(
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/career_guidance_platform"
)
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB Error:", err.message));

// ── Health check ──────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "Server running" });
});

// ── Routes ────────────────────────────────────────────────────
const authRoutes    = require("./routes/auth");
const adminRoutes   = require("./routes/admin");
const studentRoutes = require("./routes/student");
const mentorRoutes  = require("./routes/mentor");
const aiRoutes      = require("./routes/ai");

app.use("/api/auth",    authRoutes);
app.use("/api/admin",   adminRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/mentor",  mentorRoutes);
app.use("/api/ai",      aiRoutes);

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});