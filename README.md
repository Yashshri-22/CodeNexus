# ⚡ CodeNexus — Real-Time Collaborative Coding Platform

A full-stack MERN application where multiple users can join shared rooms, edit code together in real time, chat, and execute JavaScript code.

---

## 📁 Folder Structure

```
CodeNexus/
├── package.json                  # Root convenience scripts
├── README.md
│
├── server/                       # Node.js + Express backend
│   ├── package.json
│   ├── .env
│   ├── server.js                 # Main entry — Express + Socket.io
│   ├── models/
│   │   ├── User.js               # User schema + bcrypt
│   │   ├── Room.js               # Room schema + code storage
│   │   └── Message.js            # Chat message schema
│   ├── middleware/
│   │   └── auth.js               # JWT protect + socket verify
│   ├── controllers/
│   │   ├── authController.js     # register, login, getMe
│   │   └── roomController.js     # create, get, execute, save
│   └── routes/
│       ├── auth.js
│       └── room.js
│
└── client/                       # React frontend
    ├── package.json
    ├── .env
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css             # Global CSS variables + base styles
        ├── App.js                # Router + protected routes
        ├── context/
        │   ├── AuthContext.js    # Auth state + axios instance
        │   └── SocketContext.js  # Socket.io connection management
        ├── pages/
        │   ├── AuthPage.js       # Login + Register
        │   ├── DashboardPage.js  # Create/Join rooms + My Rooms
        │   └── RoomPage.js       # Main collaborative coding room
        └── components/
            ├── Editor/
            │   └── CodeEditor.js # Monaco Editor + custom theme
            ├── Chat/
            │   └── ChatPanel.js  # Real-time chat + typing indicators
            └── Room/
                ├── RoomHeader.js # Language picker, Run, Save, Room ID
                ├── UsersList.js  # Live user presence
                └── OutputConsole.js # Code execution output
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+
- **MongoDB** running locally on port 27017
- **npm** v8+

---

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Windows
net start MongoDB

# Or run directly
mongod --dbpath /data/db
```

Verify MongoDB is running:
```bash
mongosh
# You should see the MongoDB shell
```

---

### 2. Install All Dependencies

```bash
# From the CodeNexus root directory
cd CodeNexus

# Install server deps
cd server && npm install
cd ..

# Install client deps
cd client && npm install --legacy-peer-deps
cd ..
```

---

### 3. Configure Environment

**server/.env** (already set up):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/codenexus
JWT_SECRET=codenexus_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:3000
```

**client/.env** (already set up):
```env
REACT_APP_SERVER_URL=http://localhost:5000
```

---

### 4. Run the Application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd CodeNexus/server
npm run dev        # with nodemon (auto-reload)
# or
npm start          # without auto-reload
```

You should see:
```
🚀 CodeNexus server running on port 5000
✅ MongoDB connected
```

**Terminal 2 — Frontend:**
```bash
cd CodeNexus/client
npm start
```

The app opens at **http://localhost:3000**

---

## ✨ Features

| Feature | Details |
|---|---|
| **Auth** | Register/Login with bcrypt hashing + JWT (7-day tokens) |
| **Rooms** | Create with unique 8-char ID, join by ID, list your rooms |
| **Real-Time Editor** | Monaco Editor synced across all users via Socket.io |
| **Multi-Language** | JavaScript, TypeScript, Python, C++, Java, HTML, CSS, JSON |
| **Live Chat** | Real-time chat with timestamps, color-coded by user |
| **Typing Indicators** | See who's currently typing in the chat |
| **User Presence** | Live list of who's in the room with online indicators |
| **Code Execution** | Sandboxed JS execution via vm2, output shown in console |
| **Save Code** | Persist current code to MongoDB, restored on rejoin |
| **Dark Theme** | Custom Monaco theme + CSS variable-based dark UI |

---

## 🔌 Socket Events

| Event | Direction | Payload |
|---|---|---|
| `joinRoom` | Client → Server | `{ roomId }` |
| `roomJoined` | Server → Client | `{ room, currentCode, messages }` |
| `codeChange` | Client → Server | `{ roomId, code }` |
| `codeUpdate` | Server → Client | `{ code, sender }` |
| `languageChange` | Client → Server | `{ roomId, language }` |
| `languageUpdate` | Server → Client | `{ language }` |
| `sendMessage` | Client → Server | `{ roomId, message }` |
| `receiveMessage` | Server → Client | `{ id, sender, message, timestamp }` |
| `typing` | Client → Server | `{ roomId, isTyping }` |
| `typingUpdate` | Server → Client | `{ typingUsers }` |
| `usersUpdate` | Server → Client | `[{ username, socketId, ... }]` |
| `userJoined` | Server → Client | `{ user, message }` |
| `userLeft` | Server → Client | `{ user, message }` |

---

## 🛡 API Endpoints

### Auth
```
POST /api/auth/register    { username, email, password }
POST /api/auth/login       { email, password }
GET  /api/auth/me          (Protected) → returns current user
```

### Rooms
```
POST /api/rooms/create         (Protected) { name, language }
GET  /api/rooms/my-rooms       (Protected)
GET  /api/rooms/:roomId        (Protected)
POST /api/rooms/execute        (Protected) { code, language }
POST /api/rooms/:roomId/save   (Protected) { code }
```

---

## 🔧 Tech Stack

- **MongoDB** — Room + User + Message persistence
- **Express.js** — REST API server
- **React 18** — SPA frontend with React Router v6
- **Node.js** — Runtime
- **Socket.io 4** — Bi-directional real-time communication
- **Monaco Editor** — VS Code-powered code editor
- **JWT** — Stateless authentication
- **bcryptjs** — Password hashing (12 salt rounds)
- **vm2** — Sandboxed JavaScript execution

---

## 🐛 Troubleshooting

**MongoDB connection fails:**
```bash
# Check if mongod is running
ps aux | grep mongod
# Start it
mongod --dbpath ~/data/db
```

**Port 5000 already in use:**
```bash
# Change PORT in server/.env
PORT=5001
# Update client/.env accordingly
REACT_APP_SERVER_URL=http://localhost:5001
```

**Client can't connect to socket:**
- Ensure `REACT_APP_SERVER_URL` in `client/.env` matches your backend URL
- Restart the React dev server after changing `.env`

**Monaco Editor not loading:**
```bash
cd client && npm install @monaco-editor/react --legacy-peer-deps
```
