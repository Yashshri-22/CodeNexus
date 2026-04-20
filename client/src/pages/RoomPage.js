import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import CodeEditor from "../components/Editor/CodeEditor";
import ChatPanel from "../components/Chat/ChatPanel";
import UsersList from "../components/Room/UsersList";
import OutputConsole from "../components/Room/OutputConsole";
import RoomHeader from "../components/Room/RoomHeader";

export default function RoomPage() {
  const { roomId } = useParams();
  const { user, token, API } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [output, setOutput] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);

  const isRemoteUpdate = useRef(false);
  const saveTimeout = useRef(null);

  // Join socket room
  useEffect(() => {
    if (!socket || !roomId) return;

    socket.emit("joinRoom", { roomId });

    socket.on("roomJoined", ({ room, currentCode, messages: history }) => {
      setRoom(room);
      setCode(currentCode || "");
      setLanguage(room.language || "javascript");
      setMessages(history || []);
      setJoined(true);
    });

    socket.on("codeUpdate", ({ code: newCode }) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socket.on("languageUpdate", ({ language: lang }) => {
      setLanguage(lang);
    });

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("usersUpdate", (userList) => {
      setUsers(userList);
    });

    socket.on("userJoined", ({ message }) => {
      setOutput((prev) => prev + `\n[System] ${message}`);
    });

    socket.on("userLeft", ({ message }) => {
      setOutput((prev) => prev + `\n[System] ${message}`);
    });

    socket.on("typingUpdate", ({ typingUsers: tu }) => {
      setTypingUsers(tu.filter((u) => u !== user.username));
    });

    socket.on("error", ({ message }) => {
      setError(message);
    });

    return () => {
      socket.off("roomJoined");
      socket.off("codeUpdate");
      socket.off("languageUpdate");
      socket.off("receiveMessage");
      socket.off("usersUpdate");
      socket.off("userJoined");
      socket.off("userLeft");
      socket.off("typingUpdate");
      socket.off("error");
    };
  }, [socket, roomId, user]);

  // Redirect if error
  useEffect(() => {
    if (error === "Room not found") {
      setTimeout(() => navigate("/dashboard"), 2000);
    }
  }, [error]);

  const handleCodeChange = useCallback(
    (newCode) => {
      if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
        return;
      }
      setCode(newCode);
      if (socket) {
        socket.emit("codeChange", { roomId, code: newCode });
      }
    },
    [socket, roomId],
  );

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (socket) {
      socket.emit("languageChange", { roomId, language: lang });
    }
  };

  const handleSendMessage = (message) => {
    if (socket && message.trim()) {
      socket.emit("sendMessage", { roomId, message });
    }
  };

  const handleTyping = (isTyping) => {
    if (socket) {
      socket.emit("typing", { roomId, isTyping });
    }
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    setOutput("⚙ Executing...\n");

    try {
      const { data } = await API.post("/api/rooms/execute", {
        code,
        language,
      });

      if (data.success) {
        setOutput(data.output || "(no output)");
      } else {
        setOutput("" + (data.output || "Execution failed"));
      }
    } catch (err) {
      setOutput(
        "Execution failed:\n" +
          (err?.response?.data?.message || err.message || "Server error"),
      );
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSaveCode = async () => {
    try {
      await API.post(`/api/rooms/${roomId}/save`, { code });
    } catch (err) {
      console.error("Save failed");
    }
  };

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(roomId);
  };

  if (error && error === "Room not found") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "var(--bg-primary)",
          gap: 12,
        }}
      >
        <div style={{ color: "var(--danger)", fontSize: 18 }}>
          ⚠ Room not found
        </div>
        <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>
          Redirecting to dashboard...
        </div>
      </div>
    );
  }

  if (!joined) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "var(--bg-primary)",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            border: "2px solid var(--border)",
            borderTop: "2px solid var(--accent)",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <span
          style={{
            color: "var(--text-secondary)",
            letterSpacing: 2,
            fontSize: 12,
          }}
        >
          CONNECTING TO ROOM...
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-primary)",
        fontFamily: "var(--font-mono)",
        overflow: "hidden",
      }}
    >
      <RoomHeader
        room={room}
        roomId={roomId}
        language={language}
        userCount={users.length}
        onLanguageChange={handleLanguageChange}
        onExecute={handleExecute}
        onSave={handleSaveCode}
        onCopyId={handleCopyRoomId}
        isExecuting={isExecuting}
        onBack={() => navigate("/dashboard")}
      />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Left: Code Editor */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div style={{ flex: 1, overflow: "hidden" }}>
            <CodeEditor
              code={code}
              language={language}
              onChange={handleCodeChange}
            />
          </div>

          {/* Bottom: Output Console */}
          <OutputConsole
            output={output}
            isExecuting={isExecuting}
            onClear={() => setOutput("")}
          />
        </div>

        {/* Right: Chat + Users */}
        <div
          style={{
            width: 300,
            display: "flex",
            flexDirection: "column",
            borderLeft: "1px solid var(--border)",
            background: "var(--bg-secondary)",
          }}
        >
          <UsersList users={users} currentUser={user} />
          <ChatPanel
            messages={messages}
            currentUser={user}
            onSendMessage={handleSendMessage}
            typingUsers={typingUsers}
            onTyping={handleTyping}
          />
        </div>
      </div>
    </div>
  );
}
