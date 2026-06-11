// backend/models/Rating.js
const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User",
      required: true,
    },
    studentName: { type: String, default: "" },
    bookingId:   { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
    mentorName:  { type: String, default: "" },
    mentorId:    { type: Number, default: 0 },
    rating:      { type: Number, required: true, min: 1, max: 5 },
    review:      { type: String, default: "" },
    tags:        [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Rating", ratingSchema);