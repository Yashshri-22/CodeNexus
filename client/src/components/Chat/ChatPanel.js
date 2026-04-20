import React, { useState, useRef, useEffect, useCallback } from "react";

const COLORS = [
  "#6c63ff", "#00d4aa", "#ff6b6b", "#ffa502", "#a29bfe",
  "#fd79a8", "#55efc4", "#fdcb6e",
];

const getUserColor = (username) => {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};

const formatTime = (ts) => {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatPanel({ messages, currentUser, onSendMessage, typingUsers, onTyping }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);
  const isTyping = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (!isTyping.current) {
      isTyping.current = true;
      onTyping(true);
    }

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      isTyping.current = false;
      onTyping(false);
    }, 1500);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput("");
    clearTimeout(typingTimeout.current);
    isTyping.current = false;
    onTyping(false);
  };

  const s = {
    container: {
      flex: 1, display: "flex", flexDirection: "column",
      overflow: "hidden", minHeight: 0,
    },
    header: {
      padding: "10px 14px", borderBottom: "1px solid var(--border)",
      fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase",
      letterSpacing: 1.5, fontWeight: 600, flexShrink: 0,
    },
    messages: {
      flex: 1, overflow: "auto", padding: "10px",
      display: "flex", flexDirection: "column", gap: 2,
    },
    msg: (isMe) => ({
      display: "flex", flexDirection: "column",
      alignItems: isMe ? "flex-end" : "flex-start",
      marginBottom: 8,
    }),
    msgHeader: {
      display: "flex", alignItems: "center", gap: 6, marginBottom: 3,
    },
    avatar: (color) => ({
      width: 18, height: 18, borderRadius: "50%", background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 9, fontWeight: 700, color: "#fff", flexShrink: 0,
    }),
    senderName: (color) => ({
      fontSize: 11, fontWeight: 600, color: color,
    }),
    timestamp: {
      fontSize: 10, color: "var(--text-muted)",
    },
    bubble: (isMe) => ({
      maxWidth: "85%", padding: "7px 12px",
      background: isMe ? "var(--accent-dim)" : "var(--bg-tertiary)",
      border: `1px solid ${isMe ? "var(--accent)" : "var(--border)"}`,
      borderRadius: isMe ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
      fontSize: 12.5, color: "var(--text-primary)",
      lineHeight: 1.5, wordBreak: "break-word",
    }),
    inputArea: {
      padding: "10px", borderTop: "1px solid var(--border)",
      flexShrink: 0,
    },
    form: { display: "flex", gap: 6 },
    input: {
      flex: 1, padding: "8px 12px",
      background: "var(--bg-tertiary)", border: "1px solid var(--border)",
      borderRadius: "var(--radius)", color: "var(--text-primary)",
      fontFamily: "var(--font-mono)", fontSize: 12.5, outline: "none",
      resize: "none",
    },
    sendBtn: {
      padding: "8px 12px", background: "var(--accent)",
      border: "none", borderRadius: "var(--radius)", color: "#fff",
      cursor: "pointer", fontSize: 14, fontWeight: 700,
      transition: "opacity 0.2s", flexShrink: 0,
    },
    typing: {
      padding: "4px 10px", fontSize: 11,
      color: "var(--text-muted)", fontStyle: "italic", minHeight: 20,
    },
  };

  return (
    <div style={s.container}>
      <div style={s.header}>◎ Live Chat</div>

      <div style={s.messages}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 12, padding: 20 }}>
            No messages yet. Say hi! 👋
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.sender === currentUser?.username;
          const color = getUserColor(msg.sender);
          return (
            <div key={msg.id || i} style={s.msg(isMe)}>
              <div style={s.msgHeader}>
                {!isMe && <div style={s.avatar(color)}>{msg.sender[0]?.toUpperCase()}</div>}
                <span style={s.senderName(color)}>{isMe ? "You" : msg.sender}</span>
                <span style={s.timestamp}>{formatTime(msg.timestamp)}</span>
              </div>
              <div style={s.bubble(isMe)}>{msg.message}</div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div style={s.typing}>
        {typingUsers.length > 0 && (
          `${typingUsers.join(", ")} ${typingUsers.length === 1 ? "is" : "are"} typing...`
        )}
      </div>

      <div style={s.inputArea}>
        <form style={s.form} onSubmit={handleSend}>
          <input
            style={s.input} type="text" placeholder="Message..."
            value={input} onChange={handleInputChange}
            onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(e); }}
          />
          <button
            type="submit" style={s.sendBtn}
            onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
            onMouseLeave={(e) => (e.target.style.opacity = "1")}
          >
            ↑
          </button>
        </form>
      </div>
    </div>
  );
}
