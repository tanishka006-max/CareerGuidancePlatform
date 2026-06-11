const Booking = require("../models/Booking");
const Rating = require("../models/Rating");
const User = require("../models/User");

// Get booking requests
exports.getRequests = async (req, res) => {
  const bookings = await Booking.find({
    mentor: req.params.id,
    status: "pending"
  }).populate("student");

  res.json(bookings);
};

// Approve booking
exports.approveBooking = async (req, res) => {
  await Booking.findByIdAndUpdate(req.params.id, {
    status: "approved"
  });

  res.json({ message: "Booking Approved" });
};

// Reject booking
exports.rejectBooking = async (req, res) => {
  await Booking.findByIdAndUpdate(req.params.id, {
    status: "rejected"
  });

  res.json({ message: "Booking Rejected" });
};

// Get approved sessions
exports.getApprovedSessions = async (req, res) => {
  const sessions = await Booking.find({
    mentor: req.params.id,
    status: "approved"
  }).populate("student");

  res.json(sessions);
};

// Get ratings
exports.getRatings = async (req, res) => {
  const ratings = await Rating.find({
    mentor: req.params.id
  }).populate("student");

  res.json(ratings);
};

// Update availability
exports.updateAvailability = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, {
    availability: req.body.availability
  });

  res.json({ message: "Availability Updated" });
};
