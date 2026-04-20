require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const authRoutes = require("./routes/auth");
const roomRoutes = require("./routes/room");
const Room = require("./models/Room");
const Message = require("./models/Message");
const { verifySocketToken } = require("./middleware/auth");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);

app.get("/health", (req, res) =>
  res.json({ status: "ok", timestamp: new Date() }),
);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/codenexus")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// In-memory room state: { roomId: { users: Map<socketId, userInfo>, typingUsers: Set } }
const roomState = new Map();

// Socket.io
io.use(verifySocketToken);

io.on("connection", (socket) => {
  const user = socket.user;
  console.log(`🔌 User connected: ${user.username} (${socket.id})`);

  // Join room
  socket.on("joinRoom", async ({ roomId }) => {
    try {
      const room = await Room.findOne({ roomId });
      if (!room) {
        socket.emit("error", { message: "Room not found" });
        return;
      }

      socket.join(roomId);
      socket.currentRoom = roomId;

      // Initialize room state if needed
      if (!roomState.has(roomId)) {
        roomState.set(roomId, { users: new Map(), typingUsers: new Set() });
      }

      const state = roomState.get(roomId);
      // 🧹 Remove existing entry of same user (handles refresh/reconnect)
      for (let [sid, u] of state.users.entries()) {
        if (u.id === user.id) {
          state.users.delete(sid);
        }
      }

      // ✅ Add fresh connection
      state.users.set(socket.id, {
        id: user.id,
        username: user.username,
        socketId: socket.id,
        joinedAt: new Date(),
      });

      // Send current code and chat history to joining user
      const messages = await Message.find({ roomId })
        .sort({ createdAt: 1 })
        .limit(100);
      socket.emit("roomJoined", {
        room: { roomId: room.roomId, name: room.name, language: room.language },
        currentCode: room.currentCode,
        messages: messages.map((m) => ({
          id: m._id,
          sender: m.sender,
          message: m.message,
          timestamp: m.createdAt,
        })),
      });

      // Broadcast updated user list
      const usersInRoom = Array.from(state.users.values());
      io.to(roomId).emit("usersUpdate", usersInRoom);

      // Notify others
      socket.to(roomId).emit("userJoined", {
        user: { username: user.username, id: user.id },
        message: `${user.username} joined the room`,
      });

      console.log(`👥 ${user.username} joined room ${roomId}`);
    } catch (err) {
      console.error("joinRoom error:", err);
      socket.emit("error", { message: "Failed to join room" });
    }
  });

  // Code change
  const saveTimers = new Map();

  socket.on("codeChange", ({ roomId, code }) => {
    // 🔹 1. Real-time update (NO delay)
    socket.to(roomId).emit("codeUpdate", { code, sender: user.username });

    // 🔹 2. Debounced DB save
    if (saveTimers.has(roomId)) {
      clearTimeout(saveTimers.get(roomId));
    }

    const timer = setTimeout(async () => {
      try {
        await Room.findOneAndUpdate(
          { roomId },
          { currentCode: code, updatedAt: new Date() },
        );
      } catch (err) {
        console.error("Debounced save error:", err);
      }
    }, 1000); // ⏱ save after 1 second of inactivity

    saveTimers.set(roomId, timer);
  });

  // Language change
  socket.on("languageChange", ({ roomId, language }) => {
    socket.to(roomId).emit("languageUpdate", { language });
    Room.findOneAndUpdate({ roomId }, { language }).catch(console.error);
  });

  // Chat message
  socket.on("sendMessage", async ({ roomId, message }) => {
    try {
      const msgDoc = await Message.create({
        roomId,
        sender: user.username,
        senderId: user.id,
        message,
      });

      const payload = {
        id: msgDoc._id,
        sender: user.username,
        senderId: user.id,
        message,
        timestamp: msgDoc.createdAt,
      };

      io.to(roomId).emit("receiveMessage", payload);
    } catch (err) {
      console.error("sendMessage error:", err);
    }
  });

  // Typing indicator
  socket.on("typing", ({ roomId, isTyping }) => {
    if (!roomState.has(roomId)) return;
    const state = roomState.get(roomId);

    if (isTyping) {
      state.typingUsers.add(user.username);
    } else {
      state.typingUsers.delete(user.username);
    }

    socket.to(roomId).emit("typingUpdate", {
      typingUsers: Array.from(state.typingUsers),
    });
  });

  // Code execution result relay
  socket.on("executionResult", ({ roomId, output }) => {
    io.to(roomId).emit("executionOutput", { output, executor: user.username });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const roomId = socket.currentRoom;
    if (roomId && roomState.has(roomId)) {
      const state = roomState.get(roomId);
      state.users.delete(socket.id);
      state.typingUsers.delete(user.username);

      const usersInRoom = Array.from(state.users.values());
      io.to(roomId).emit("usersUpdate", usersInRoom);
      io.to(roomId).emit("userLeft", {
        user: { username: user.username },
        message: `${user.username} left the room`,
      });

      if (state.users.size === 0) {
        roomState.delete(roomId);
      }
    }
    console.log(`🔌 User disconnected: ${user.username}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 CodeNexus server running on port ${PORT}`);
});
