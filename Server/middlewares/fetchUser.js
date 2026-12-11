const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

// Verify JWT token
const fetchUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        msg: "Authentication token required",
        status: false,
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find authenticated user
    const user = await userModel.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        msg: "User not found",
        status: false,
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      msg: "Invalid or expired token",
      status: false,
    });
  }
};

// Admin authorization
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.userType !== "Admin") {
    return res.status(403).json({
      msg: "Access denied. Admin only",
      status: false,
    });
  }

  next();
};

// Ordinary user authorization
const isOrdinary = (req, res, next) => {
  if (!req.user || req.user.userType !== "Ordinary") {
    return res.status(403).json({
      msg: "Access denied. Ordinary user only",
      status: false,
    });
  }

  next();
};

module.exports = {
  fetchUser,
  isAdmin,
  isOrdinary,
};