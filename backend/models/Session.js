// models/Session.js

const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: Date,
  status: {
    type: String,
    enum: ["pending", "approved", "completed"],
    default: "pending"
  },
  feedback: String,
  rating: Number
});

module.exports = mongoose.model("Session", sessionSchema);
