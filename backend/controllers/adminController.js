const User = require("../models/User");
const Category = require("../models/Category");

// Get all mentors waiting for approval
exports.getPendingMentors = async (req, res) => {
  const mentors = await User.find({
    role: "mentor",
    isApproved: false
  });
  res.json(mentors);
};

// Approve mentor
exports.approveMentor = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isApproved: true });
  res.json({ message: "Mentor Approved" });
};

// Ban user
exports.banUser = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isBanned: true });
  res.json({ message: "User Banned" });
};

// Get all users
exports.getAllUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

// Create category
exports.createCategory = async (req, res) => {
  const category = new Category(req.body);
  await category.save();
  res.json(category);
};

// Get categories
exports.getCategories = async (req, res) => {
  const categories = await Category.find();
  res.json(categories);
};

// Delete category
exports.deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: "Category Deleted" });
};
