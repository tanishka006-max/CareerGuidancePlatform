// backend/models/Booking.js
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    mentorId: {
      type: Number, // frontend mentor list id (1-6)
    },
    mentorName: {
      type: String,
      required: true,
    },
    mentorRole: {
      type: String,
      default: "",
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      default: "General Guidance",
    },
    price: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["confirmed", "pending", "approved", "rejected", "cancelled"],
      default: "confirmed",
    },
    studentName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);