const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: Number,
    required: true,
  },

  count: {
    type: Number,
    required: true,
  },

  rent: {
    type: Number,
    required: true,
  },

  type: {
    type: String,
    required: true,
  },

  photos: {
    type: Array,
    default: [],
  },

  description: {
    type: String,
    required: true,
  },

  currentbooking: {
    type: Array,
    default: [],
  },

  bookingVersion: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model("rooms", roomSchema);
