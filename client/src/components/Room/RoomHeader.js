import React, { useState } from "react";

const LANGUAGES = ["javascript", "python", "c", "cpp", "java"];

export default function RoomHeader({
  room, roomId, language, userCount,
  onLanguageChange, onExecute, onSave, onCopyId, isExecuting, onBack,
}) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = () => {
    onCopyId();
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSave = async () => {
    await onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const s = {
    header: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 16px", height: 52, background: "var(--bg-secondary)",
      borderBottom: "1px solid var(--border)", flexShrink: 0, gap: 12,
    },
    left: { display: "flex", alignItems: "center", gap: 12 },
    backBtn: {
      padding: "5px 10px", background: "transparent",
      border: "1px solid var(--border)", borderRadius: 6,
      color: "var(--text-secondary)", cursor: "pointer",
      fontSize: 12, fontFamily: "var(--font-mono)",
    },
    roomName: {
      fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15,
      color: "var(--text-primary)",
    },
    roomIdBadge: {
      display: "flex", alignItems: "center", gap: 6,
      background: "var(--accent-dim)", border: "1px solid var(--accent)",
      borderRadius: 6, padding: "3px 10px", cursor: "pointer",
    },
    roomIdText: { color: "var(--accent)", fontSize: 12, fontWeight: 600, letterSpacing: 1 },
    right: { display: "flex", alignItems: "center", gap: 8 },
    select: {
      padding: "5px 10px", background: "var(--bg-tertiary)",
      border: "1px solid var(--border)", borderRadius: 6,
      color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: 12,
      cursor: "pointer", outline: "none",
    },
    btn: (color, bg) => ({
      padding: "6px 14px", background: bg || "transparent",
      border: `1px solid ${color}`, borderRadius: 6,
      color: color, cursor: "pointer",
      fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600,
      transition: "opacity 0.2s", display: "flex", alignItems: "center", gap: 6,
    }),
    dot: {
      width: 7, height: 7, borderRadius: "50%",
      background: "var(--success)", display: "inline-block",
      boxShadow: "0 0 6px var(--success)",
    },
    userCount: {
      fontSize: 12, color: "var(--text-secondary)",
      display: "flex", alignItems: "center", gap: 5,
    },
  };

  return (
    <div style={s.header}>
      <div style={s.left}>
        <button style={s.backBtn} onClick={onBack}>← Dashboard</button>
        <span style={s.roomName}>{room?.name || "Loading..."}</span>
        <div style={s.roomIdBadge} onClick={handleCopy} title="Click to copy Room ID">
          <span style={s.roomIdText}>{copied ? "COPIED!" : roomId}</span>
          <span style={{ fontSize: 10 }}>{copied ? "✓" : "⎘"}</span>
        </div>
      </div>

      <div style={s.right}>
        <span style={s.userCount}>
          <span style={s.dot} />
          {userCount} online
        </span>

        <select style={s.select} value={language} onChange={(e) => onLanguageChange(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        <button style={s.btn(saved ? "var(--success)" : "var(--text-secondary)")} onClick={handleSave}>
          {saved ? "✓ Saved" : "💾 Save"}
        </button>

        <button
          style={s.btn("var(--accent2)", isExecuting ? "transparent" : "var(--accent2-dim)")}
          onClick={onExecute} disabled={isExecuting}
        >
          {isExecuting ? "⚙ Running..." : "▶ Run"}
        </button>
      </div>
    </div>
  );
}