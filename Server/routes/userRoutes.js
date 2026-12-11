const express = require("express");

const { signup, login, getUser } = require("../controllers/userController");

const { fetchUser } = require("../middlewares/fetchUser");

const router = express.Router();

// Registration Route
router.post("/SignUp", signup);

// Login Route
router.post("/Login", login);

// Protected User Route
router.get("/getuser", fetchUser, getUser);

module.exports = router;
