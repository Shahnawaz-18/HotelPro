const mongoose = require("mongoose");

const roomModel = require("../models/roomModel");

const {
  validateDates,

  getAvailableCount,
} = require("../utils/bookingUtils");

// ========================================
// ADD ROOM
// ========================================

const addRoom = async (req, res) => {
  try {
    const {
      roomNumber,

      count,

      rent,

      type,

      photos,

      description,
    } = req.body;

    if (
      !Number.isInteger(roomNumber) ||
      roomNumber <= 0 ||
      !Number.isInteger(count) ||
      count <= 0 ||
      !Number.isFinite(rent) ||
      rent <= 0 ||
      typeof type !== "string" ||
      !type.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !Array.isArray(photos) ||
      !photos.every((photo) => typeof photo === "string")
    ) {
      return res.status(400).json({
        msg: "Invalid room details",

        status: false,
      });
    }

    const existingRoom = await roomModel.findOne({
      roomNumber,
    });

    if (existingRoom) {
      return res.status(409).json({
        msg: "Room number already exists",

        status: false,
      });
    }

    const room = await roomModel.create({
      roomNumber,

      count,

      rent,

      type: type.trim(),

      photos,

      description: description.trim(),

      currentbooking: [],
    });

    return res.status(201).json({
      msg: "Room added successfully",

      status: true,

      room,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Unable to add room",

      status: false,
    });
  }
};

// ========================================
// GET ALL ROOMS
// ========================================


const getAllRooms = async (req, res) => {
  try {
    const rooms = await roomModel.find().select("-bookingVersion").lean();

    const roomsWithBookingCount = rooms.map((room) => {
      const activeBookings = (room.currentbooking || []).filter(
        (booking) => booking.status === "booked",
      );

      return {
        ...room,
        currentbooking: activeBookings,
        currentBookingCount: activeBookings.length,
      };
    });

    return res.status(200).json({
      status: true,
      rooms: roomsWithBookingCount,
    });
  } catch (error) {
    console.error("Get all rooms error:", error.message);

    return res.status(500).json({
      msg: "Unable to fetch rooms",
      status: false,
    });
  }
};


// ========================================
// GET ROOM BY ID
// ========================================

const getRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        msg: "Invalid room ID",

        status: false,
      });
    }

    const room = await roomModel
      .findById(id)

      .select("-currentbooking -bookingVersion");

    if (!room) {
      return res.status(404).json({
        msg: "Room not found",

        status: false,
      });
    }

    return res.status(200).json({
      status: true,

      room,
    });
  } catch (error) {
    return res.status(500).json({
      msg: "Unable to fetch room",

      status: false,
    });
  }
};

// ========================================
// GET AVAILABLE ROOMS
// ========================================

const getAvailableRooms = async (req, res) => {
  try {
    const {
      fromdate,

      todate,

      type,
    } = req.query;

    if (!validateDates(fromdate, todate)) {
      return res.status(400).json({
        msg: "Invalid booking dates",

        status: false,
      });
    }

    const filter = {};

    if (type) {
      if (typeof type !== "string") {
        return res.status(400).json({
          msg: "Invalid room type",

          status: false,
        });
      }

      filter.type = type.trim();
    }

    const rooms = await roomModel.find(filter);

    const availableRooms = [];

    for (const room of rooms) {
      const availableCount = getAvailableCount(
        room,

        fromdate,

        todate,
      );

      if (availableCount > 0) {
        const roomData = room.toObject();

        delete roomData.currentbooking;

        delete roomData.bookingVersion;

        availableRooms.push({
          ...roomData,

          availableCount,
        });
      }
    }

    return res.status(200).json({
      status: true,

      rooms: availableRooms,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      msg: "Unable to fetch available rooms",

      status: false,
    });
  }
};

module.exports = {
  addRoom,

  getAllRooms,

  getRoomById,

  getAvailableRooms,
};
