const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
      maxlength: [50, "Room name cannot exceed 50 characters"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    language: {
      type: String,
      default: "javascript",
      enum: ["javascript", "typescript", "python", "c", "cpp", "java", "html", "css", "json"],
    },
    currentCode: {
      type: String,
      default: "// Welcome to CodeNexus!\n// Start coding collaboratively...\n\nconsole.log('Hello, World!');",
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);