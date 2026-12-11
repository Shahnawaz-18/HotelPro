const userModel = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// User Registration
const signup = async (req, res) => {
  try {
    const { name, email, password, c_password, phone, userType, adminSecret } =
      req.body;

    // Check required fields
    if (!name || !email || !password || !c_password || !phone || !userType) {
      return res.status(400).json({
        msg: "All fields are required",
        status: false,
      });
    }

    // Check password confirmation
    if (password !== c_password) {
      return res.status(400).json({
        msg: "Passwords do not match",
        status: false,
      });
    }

    // Password validation
    if (
      typeof password !== "string" ||
      password.length < 6 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        msg: "Password must be at least 6 characters and at most 72 bytes",
        status: false,
      });
    }

    // Validate user type
    if (!["Admin", "Ordinary"].includes(userType)) {
      return res.status(400).json({
        msg: "Invalid user type",
        status: false,
      });
    }

    // Authorize Admin registration
    if (
      userType === "Admin" &&
      (!process.env.ADMIN_SECRET || adminSecret !== process.env.ADMIN_SECRET)
    ) {
      return res.status(403).json({
        msg: "Admin registration is not authorized",
        status: false,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Check existing user
    const user = await userModel.findOne({
      email: normalizedEmail,
    });

    if (user) {
      return res.status(400).json({
        msg: "Email already registered",
        status: false,
      });
    }

    // Hash password
    const saltRounds = 10;

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    await userModel.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      userType,
    });

    return res.status(201).json({
      msg: "User registered successfully",
      status: true,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Internal server error",
      status: false,
    });
  }
};

// User Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({
        msg: "Email and password are required",
        status: false,
      });
    }

    // Find registered user
    const user = await userModel.findOne({
      email: String(email).trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        msg: "Invalid email or password",
        status: false,
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        msg: "Invalid email or password",
        status: false,
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        userType: user.userType,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    return res.status(200).json({
      msg: "Login successful",
      status: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
      },
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Internal server error",
      status: false,
    });
  }
};

// Get authenticated user
const getUser = async (req, res) => {
  try {
    return res.status(200).json({
      status: true,
      user: req.user,
    });
  } catch (error) {
    return res.status(500).json({
      msg: "Internal server error",
      status: false,
    });
  }
};

module.exports = {
  signup,
  login,
  getUser,
};
