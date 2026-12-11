const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    roomid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "rooms",
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    username: {
      type: String,
      required: true,
    },

    fromdate: {
      type: String,
      required: true,
    },

    todate: {
      type: String,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    totaldays: {
      type: Number,
      required: true,
    },

    phone: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "booked", "cancelled", "expired"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refund_pending",
        "refunded",
        "legacy",
      ],
      default: "legacy",
    },

    paymentAmount: {
      type: Number,
    },

    currency: {
      type: String,
      default: "INR",
    },

    requestId: {
      type: String,
    },

    razorpayOrderId: {
      type: String,
    },

    razorpayPaymentId: {
      type: String,
    },

    orderCreationStatus: {
      type: String,
      enum: ["not_started", "creating", "created", "unknown"],
      default: "not_started",
    },

    holdExpiresAt: {
      type: Date,
    },

    paidAt: {
      type: Date,
    },

    refundId: {
      type: String,
    },

    refundStatus: {
      type: String,
      enum: ["none", "pending", "processed", "failed"],
      default: "none",
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate booking requests by the same user.

bookingSchema.index(
  {
    userid: 1,
    requestId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      requestId: {
        $type: "string",
      },
    },
  },
);

// Prevent the same Razorpay order from being assigned
// to multiple bookings.

bookingSchema.index(
  {
    razorpayOrderId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      razorpayOrderId: {
        $type: "string",
      },
    },
  },
);

// Prevent the same payment from confirming
// multiple bookings.

bookingSchema.index(
  {
    razorpayPaymentId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      razorpayPaymentId: {
        $type: "string",
      },
    },
  },
);

bookingSchema.index({
  roomid: 1,
  status: 1,
  fromdate: 1,
  todate: 1,
});

bookingSchema.index({
  status: 1,
  holdExpiresAt: 1,
});

module.exports = mongoose.model("Booking", bookingSchema);
