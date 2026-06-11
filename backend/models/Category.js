const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  desc: { type: String, default: "" },
  skills: [{ type: String }]
});

module.exports = mongoose.model("Category", categorySchema);
