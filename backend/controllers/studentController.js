const User = require("../models/User");
const Booking = require("../models/Booking");
const Rating = require("../models/Rating");

// Get approved mentors
exports.getMentors = async (req, res) => {
  const mentors = await User.find({
    role: "mentor",
    isApproved: true,
    isBanned: false
  });
  res.json(mentors);
};

// Search mentor by skill
exports.searchMentor = async (req, res) => {
  const mentors = await User.find({
    role: "mentor",
    expertise: req.query.skill,
    isApproved: true
  });
  res.json(mentors);
};

// Book session
exports.bookSession = async (req, res) => {
  const booking = new Booking(req.body);
  await booking.save();
  res.json(booking);
};

// View my bookings
exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({
    student: req.params.id
  }).populate("mentor");
  res.json(bookings);
};

// Give rating
exports.giveRating = async (req, res) => {
  const rating = new Rating(req.body);
  await rating.save();
  res.json(rating);
};
