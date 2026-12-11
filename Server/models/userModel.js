const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: "Name is required",
    },

    email: {
      type: String,
      required: "Email is required",
    },

    password: {
      type: String,
      required: "Password is required",
    },

    phone: {
      type: Number,
      required: "Phone is required",
    },

    userType: {
      type: String,
      required: "UserType is required",
    },
  },
  {
    timestamps: true,
  },
);

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
