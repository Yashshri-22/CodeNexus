const express = require("express");
const router = express.Router();
const { createRoom, getRoom, getUserRooms, executeCode, saveCode, deleteRoom } = require("../controllers/roomController");
const { protect } = require("../middleware/auth");

router.post("/create", protect, createRoom);
router.get("/my-rooms", protect, getUserRooms);
router.get("/:roomId", protect, getRoom);
router.post("/execute", protect, executeCode);
router.post("/:roomId/save", protect, saveCode);
router.delete("/:roomId", protect, deleteRoom);
module.exports = router;
