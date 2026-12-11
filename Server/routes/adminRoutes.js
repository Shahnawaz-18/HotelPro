const express = require("express");

const {
  getAllBookings,
  getAllUsers,
} = require("../controllers/adminController");

const { fetchUser, isAdmin } = require("../middlewares/fetchUser");

const router = express.Router();

// Get all bookings - Admin only
router.get("/getallbookings", fetchUser, isAdmin, getAllBookings);

// Get all users - Admin only
router.get("/getallusers", fetchUser, isAdmin, getAllUsers);

module.exports = router;
