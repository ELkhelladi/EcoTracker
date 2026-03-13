const mongoose = require("mongoose");

const wasteSchema = new mongoose.Schema({
  userId: String,
  imageUrl: String,
  lat: Number,
  lng: Number,
  type: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Waste", wasteSchema);