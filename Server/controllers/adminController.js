const bookingModel = require("../models/bookingModel");
const userModel = require("../models/userModel");

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingModel.find().select("-cardDetails").sort({
      createdAt: -1,
    });

    return res.status(200).json({
      status: true,
      bookings,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Unable to fetch bookings",
      status: false,
    });
  }
};

// Get all registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find().select("-password").sort({
      createdAt: -1,
    });

    return res.status(200).json({
      status: true,
      users,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Unable to fetch users",
      status: false,
    });
  }
};

module.exports = {
  getAllBookings,
  getAllUsers,
};
