require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const bookingModel = require("./models/bookingModel");

const userRoutes = require("./routes/userRoutes");

const roomRoutes = require("./routes/roomRoutes");

const bookingRoutes = require("./routes/bookingRoutes");

const adminRoutes = require("./routes/adminRoutes");

const app = express();

const PORT = process.env.PORT || 8001;

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = [
  process.env.CLIENT_URL,

  process.env.NODE_ENV !== "production" ? "http://localhost:5173" : null,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Postman and server-to-server requests.

      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin not allowed by CORS");

      error.statusCode = 403;

      return callback(error);
    },

    methods: ["GET", "POST", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

// ========================================
// DEFAULT ROUTE
// ========================================

app.get("/", (req, res) => {
  res.status(200).send("HotelPro Backend is Running");
});

// ========================================
// API ROUTES
// ========================================

app.use("/", userRoutes);

app.use("/", roomRoutes);

app.use("/", bookingRoutes);

app.use("/", adminRoutes);

// ========================================
// INVALID ROUTE
// ========================================

app.use((req, res) => {
  res.status(404).json({
    msg: "API route not found",

    status: false,
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error(error.message);

  res.status(error.statusCode || 500).json({
    msg:
      error.statusCode === 403 ? "Origin not allowed" : "Internal server error",

    status: false,
  });
});

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
  try {
    const requiredVariables = [
      "MONGO_URI",

      "JWT_SECRET",

      "ADMIN_SECRET",

      "CLIENT_URL",
    ];

    for (const variable of requiredVariables) {
      if (!process.env[variable]) {
        throw new Error(`${variable} is missing`);
      }
    }

    await connectDB();

    // Ensure unique booking indexes exist.

    await bookingModel.createIndexes();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`HotelPro Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(
      "Server startup failed:",

      error.message,
    );

    process.exit(1);
  }
};

startServer();
