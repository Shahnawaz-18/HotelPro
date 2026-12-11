const express = require("express");

const {
  bookRoom,

  getBookingsByUserId,

  cancelBooking,
} = require("../controllers/bookingController");

const {
  fetchUser,

  isOrdinary,
} = require("../middlewares/fetchUser");

const router = express.Router();

// Book a room.

router.post(
  "/bookroom",

  fetchUser,

  isOrdinary,

  bookRoom,
);

// Get customer's booking history.

router.get(
  "/getbookingsbyuserid",

  fetchUser,

  isOrdinary,

  getBookingsByUserId,
);

// Cancel booking.

router.post(
  "/cancelbooking",

  fetchUser,

  isOrdinary,

  cancelBooking,
);

module.exports = router;
