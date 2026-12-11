const express = require("express");

const {
  addRoom,

  getAllRooms,

  getRoomById,

  getAvailableRooms,
} = require("../controllers/roomController");

const {
  fetchUser,

  isAdmin,

  isOrdinary,
} = require("../middlewares/fetchUser");

const router = express.Router();

router.post(
  "/addroom",

  fetchUser,

  isAdmin,

  addRoom,
);

router.get(
  "/getallrooms",

  getAllRooms,
);

router.get(
  "/getroombyid/:id",

  fetchUser,

  isOrdinary,

  getRoomById,
);

router.get(
  "/availablerooms",

  fetchUser,

  isOrdinary,

  getAvailableRooms,
);

module.exports = router;
