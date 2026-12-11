const mongoose = require("mongoose");

const bookingModel = require("../models/bookingModel");

const roomModel = require("../models/roomModel");

const {
  validateDates,

  getTotalDays,

  getAvailableCount,

  calculateAmount,
} = require("../utils/bookingUtils");

// Custom error class.

class RequestError extends Error {
  constructor(statusCode, message) {
    super(message);

    this.statusCode = statusCode;
  }
}

// Validate fictional demo card details.

const validateDemoCard = (cardDetails) => {
  if (!cardDetails || typeof cardDetails !== "object") {
    return false;
  }

  const {
    cardholdername,

    cardnumber,

    cvvcode,

    expmonthyear,
  } = cardDetails;

  return (
    typeof cardholdername === "string" &&
    cardholdername.trim() === "Test Customer" &&
    typeof cardnumber === "string" &&
    cardnumber.replace(/\s/g, "") === "4242424242424242" &&
    cvvcode === "123" &&
    expmonthyear === "12/30"
  );
};

// Send booking response without card details.

const sendBooking = (res, booking, statusCode = 200) => {
  const bookingData = booking.toObject();

  delete bookingData.cardDetails;

  return res.status(statusCode).json({
    msg: "Room booked successfully",

    status: true,

    booking: bookingData,
  });
};

// Check whether request ID belongs to
// the same booking details.

const sameRequest = (booking, roomid, fromdate, todate) => {
  return (
    booking.roomid.toString() === roomid.toLowerCase() &&
    booking.fromdate === fromdate &&
    booking.todate === todate
  );
};

// ========================================
// BOOK ROOM
// ========================================

const bookRoom = async (req, res) => {
  let session;

  try {
    const {
      roomid,

      fromdate,

      todate,

      cardDetails,

      requestId,
    } = req.body || {};

    // Validate room ID.

    if (typeof roomid !== "string" || !mongoose.isValidObjectId(roomid)) {
      throw new RequestError(400, "Invalid room ID");
    }

    // Validate request ID.

    if (
      typeof requestId !== "string" ||
      !/^[a-zA-Z0-9_-]{16,100}$/.test(requestId)
    ) {
      throw new RequestError(400, "Valid request ID is required");
    }

    // Validate demo payment.

    if (!validateDemoCard(cardDetails)) {
      throw new RequestError(400, "Invalid demo card details");
    }

    // Check repeated booking request.

    const existingBooking = await bookingModel.findOne({
      userid: req.user._id,

      requestId,
    });

    if (existingBooking) {
      if (!sameRequest(existingBooking, roomid, fromdate, todate)) {
        throw new RequestError(409, "Request ID already used");
      }

      return sendBooking(res, existingBooking);
    }

    // Validate dates for a new booking.

    if (!validateDates(fromdate, todate)) {
      throw new RequestError(400, "Invalid booking dates");
    }

    session = await mongoose.startSession();

    let booking;

    let alreadyExists = false;

    // Start database transaction.

    await session.withTransaction(async () => {
      // Recheck duplicate request.

      const duplicate = await bookingModel
        .findOne({
          userid: req.user._id,

          requestId,
        })
        .session(session);

      if (duplicate) {
        if (!sameRequest(duplicate, roomid, fromdate, todate)) {
          throw new RequestError(409, "Request ID already used");
        }

        booking = duplicate;

        alreadyExists = true;

        return;
      }

      alreadyExists = false;

      // Lock room through a database write.

      const room = await roomModel.findOneAndUpdate(
        {
          _id: roomid,
        },

        {
          $inc: {
            bookingVersion: 1,
          },
        },

        {
          new: true,
          session,
        },
      );

      if (!room) {
        throw new RequestError(404, "Room not found");
      }

      // Check room availability.

      const availableCount = getAvailableCount(
        room,

        fromdate,

        todate,
      );

      if (availableCount <= 0) {
        throw new RequestError(409, "Room is not available for selected dates");
      }

      // Calculate booking duration.

      const totaldays = getTotalDays(
        fromdate,

        todate,
      );

      // Calculate amount on server.

      const totalAmount = calculateAmount(room.rent, totaldays) / 100;

      const bookingId = new mongoose.Types.ObjectId();

      // Create booking.

      const createdBookings = await bookingModel.create(
        [
          {
            _id: bookingId,

            roomid: room._id,

            type: room.type,

            userid: req.user._id,

            username: req.user.name,

            fromdate,

            todate,

            totalAmount,

            totaldays,

            phone: req.user.phone,

            requestId,

            cardDetails: {
              cardholdername: "Test Customer",

              cardnumber: "****4242",

              expmonthyear: "12/30",
            },

            status: "booked",
          },
        ],

        {
          session,
        },
      );

      booking = createdBookings[0];

      // Update room reservation.

      await roomModel.updateOne(
        {
          _id: room._id,
        },

        {
          $push: {
            currentbooking: {
              booking_id: bookingId,

              user_id: req.user._id,

              fromdate,

              todate,

              status: "booked",
            },
          },
        },

        {
          session,
        },
      );
    });

    return sendBooking(
      res,

      booking,

      alreadyExists ? 200 : 201,
    );
  } catch (error) {
    // Handle concurrent duplicate requests.

    if (error.code === 11000) {
      try {
        const existingBooking = await bookingModel.findOne({
          userid: req.user._id,

          requestId: req.body.requestId,
        });

        if (existingBooking) {
          if (
            !sameRequest(
              existingBooking,
              req.body.roomid,
              req.body.fromdate,
              req.body.todate,
            )
          ) {
            return res.status(409).json({
              msg: "Request ID already used",

              status: false,
            });
          }

          return sendBooking(res, existingBooking);
        }
      } catch (lookupError) {
        console.error(lookupError.message);
      }
    }

    console.error("Booking error:", error.message);

    return res.status(error.statusCode || 500).json({
      msg: error.statusCode ? error.message : "Unable to book room",

      status: false,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// ========================================
// GET USER BOOKING HISTORY
// ========================================

const getBookingsByUserId = async (req, res) => {
  try {
    const bookings = await bookingModel
      .find({
        userid: req.user._id,

        status: {
          $in: ["booked", "cancelled"],
        },
      })

      .select("-cardDetails")

      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      status: true,

      bookings,
    });
  } catch (error) {
    console.error("Booking history error:", error.message);

    return res.status(500).json({
      msg: "Unable to fetch bookings",

      status: false,
    });
  }
};

// ========================================
// CANCEL BOOKING
// ========================================

const cancelBooking = async (req, res) => {
  let session;

  try {
    const { bookingid } = req.body || {};

    if (typeof bookingid !== "string" || !mongoose.isValidObjectId(bookingid)) {
      throw new RequestError(400, "Invalid booking ID");
    }

    session = await mongoose.startSession();

    let booking;

    await session.withTransaction(async () => {
      // Find customer's booking.

      booking = await bookingModel
        .findOne({
          _id: bookingid,

          userid: req.user._id,
        })
        .session(session);

      if (!booking) {
        throw new RequestError(404, "Booking not found");
      }

      // Already cancelled.

      if (booking.status === "cancelled") {
        return;
      }

      if (booking.status !== "booked") {
        throw new RequestError(409, "Booking cannot be cancelled");
      }

      // Remove room reservation.

      const result = await roomModel.updateOne(
        {
          _id: booking.roomid,
        },

        {
          $pull: {
            currentbooking: {
              booking_id: booking._id,
            },
          },

          $inc: {
            bookingVersion: 1,
          },
        },

        {
          session,
        },
      );

      if (result.matchedCount === 0) {
        throw new RequestError(409, "Associated room not found");
      }

      // Update booking status.

      booking.status = "cancelled";

      await booking.save({
        session,
      });
    });

    const bookingData = booking.toObject();

    delete bookingData.cardDetails;

    return res.status(200).json({
      msg: "Booking cancelled successfully",

      status: true,

      booking: bookingData,
    });
  } catch (error) {
    console.error("Cancellation error:", error.message);

    return res.status(error.statusCode || 500).json({
      msg: error.statusCode ? error.message : "Unable to cancel booking",

      status: false,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  bookRoom,

  getBookingsByUserId,

  cancelBooking,
};
