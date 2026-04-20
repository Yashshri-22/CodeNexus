import React from "react";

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

export default function UsersList({ users, currentUser }) {
  const s = {
    container: {
      borderBottom: "1px solid var(--border)", padding: "12px 14px",
      flexShrink: 0,
    },
    title: {
      fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase",
      letterSpacing: 1.5, marginBottom: 10, fontWeight: 600,
    },
    list: { display: "flex", flexDirection: "column", gap: 6 },
    item: {
      display: "flex", alignItems: "center", gap: 8,
      padding: "5px 6px", borderRadius: 6,
    },
    avatar: (color) => ({
      width: 26, height: 26, borderRadius: "50%", background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 11, fontWeight: 700, color: "#fff", flexShrink: 0,
      boxShadow: `0 0 0 2px rgba(0,0,0,0.5)`,
    }),
    username: {
      fontSize: 12, color: "var(--text-primary)", flex: 1,
      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
    },
    youBadge: {
      fontSize: 9, color: "var(--accent)", background: "var(--accent-dim)",
      padding: "1px 5px", borderRadius: 3, fontWeight: 700,
    },
    dot: {
      width: 6, height: 6, borderRadius: "50%", background: "var(--success)",
      flexShrink: 0, boxShadow: "0 0 4px var(--success)",
    },
  };

  return (
    <div style={s.container}>
      <div style={s.title}>◉ Users in Room ({users.length})</div>
      <div style={s.list}>
        {users.map((u) => {
          const color = getUserColor(u.username);
          const isMe = u.id === currentUser?.id || u.username === currentUser?.username;
          return (
            <div key={u.socketId} style={{ ...s.item, background: isMe ? "var(--accent-dim)" : "transparent" }}>
              <div style={s.avatar(color)}>
                {u.username?.[0]?.toUpperCase()}
              </div>
              <span style={s.username}>{u.username}</span>
              {isMe && <span style={s.youBadge}>YOU</span>}
              <span style={s.dot} title="Online" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
