import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const s = {
  page: {
    minHeight: "100vh",
    background: "var(--bg-primary)",
    fontFamily: "var(--font-mono)",
    overflow: "auto",
  },
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 32px",
    borderBottom: "1px solid var(--border)",
    background: "var(--bg-secondary)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontFamily: "var(--font-display)",
    fontWeight: 800,
    fontSize: 20,
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  userBadge: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 13,
    color: "#fff",
  },
  logoutBtn: {
    padding: "6px 14px",
    background: "transparent",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    color: "var(--text-secondary)",
    cursor: "pointer",
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    transition: "all 0.2s",
  },
  main: { maxWidth: 900, margin: "0 auto", padding: "40px 24px" },
  heading: {
    fontFamily: "var(--font-display)",
    fontWeight: 800,
    fontSize: 32,
    color: "var(--text-primary)",
    marginBottom: 8,
  },
  sub: { color: "var(--text-secondary)", marginBottom: 40, fontSize: 14 },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
    marginBottom: 40,
  },
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: 28,
  },
  cardTitle: {
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: 16,
    marginBottom: 4,
    color: "var(--text-primary)",
  },
  cardSub: { color: "var(--text-secondary)", fontSize: 12, marginBottom: 20 },
  label: {
    display: "block",
    fontSize: 11,
    color: "var(--text-secondary)",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    background: "var(--bg-secondary)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-mono)",
    fontSize: 13,
    outline: "none",
    marginBottom: 12,
    transition: "border-color 0.2s",
  },
  select: {
    width: "100%",
    padding: "10px 14px",
    background: "var(--bg-secondary)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-mono)",
    fontSize: 13,
    outline: "none",
    marginBottom: 12,
    cursor: "pointer",
  },
  btnPrimary: {
    width: "100%",
    padding: "11px",
    background: "linear-gradient(135deg, var(--accent), #5a52e0)",
    border: "none",
    borderRadius: "var(--radius)",
    color: "#fff",
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  btnSecondary: {
    width: "100%",
    padding: "11px",
    background: "var(--accent2-dim)",
    border: "1px solid var(--accent2)",
    borderRadius: "var(--radius)",
    color: "var(--accent2)",
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  sectionTitle: {
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    fontSize: 18,
    color: "var(--text-primary)",
    marginBottom: 16,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  roomList: { display: "flex", flexDirection: "column", gap: 10 },
  roomItem: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "14px 18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    cursor: "pointer",
    transition: "border-color 0.2s, background 0.2s",
  },
  roomId: {
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--accent)",
    background: "var(--accent-dim)",
    padding: "2px 8px",
    borderRadius: 4,
  },
  langBadge: {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 4,
    background: "var(--bg-tertiary)",
    color: "var(--text-secondary)",
    border: "1px solid var(--border)",
  },
  error: {
    background: "rgba(255,71,87,0.1)",
    border: "1px solid rgba(255,71,87,0.3)",
    borderRadius: "var(--radius)",
    padding: "8px 12px",
    color: "var(--danger)",
    fontSize: 12,
    marginBottom: 10,
  },
  emptyState: {
    textAlign: "center",
    padding: "40px 20px",
    color: "var(--text-muted)",
    fontSize: 13,
  },
};

export default function DashboardPage() {
  const { user, logout, API } = useAuth();
  const navigate = useNavigate();
  const [createForm, setCreateForm] = useState({
    name: "",
    language: "javascript",
  });
  const [joinId, setJoinId] = useState("");
  const [myRooms, setMyRooms] = useState([]);
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [loadingJoin, setLoadingJoin] = useState(false);

  useEffect(() => {
    fetchMyRooms();
  }, []);

  const fetchMyRooms = async () => {
    try {
      const { data } = await API.get("/api/rooms/my-rooms");
      setMyRooms(data.rooms);
    } catch (err) {
      console.error("Failed to fetch rooms");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim()) {
      setCreateError("Room name is required");
      return;
    }
    setLoadingCreate(true);
    setCreateError("");
    try {
      const { data } = await API.post("/api/rooms/create", createForm);
      navigate(`/room/${data.room.roomId}`);
    } catch (err) {
      setCreateError(err?.response?.data?.message || "Failed to create room");
    } finally {
      setLoadingCreate(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    const id = joinId.trim().toUpperCase();
    if (!id) {
      setJoinError("Room ID is required");
      return;
    }
    setLoadingJoin(true);
    setJoinError("");
    try {
      await API.get(`/api/rooms/${id}`);
      navigate(`/room/${id}`);
    } catch (err) {
      setJoinError("Room not found. Check the ID and try again.");
    } finally {
      setLoadingJoin(false);
    }
  };

  const handleDelete = async (roomId) => {
  const confirmDelete = window.confirm("Delete this room?");
  if (!confirmDelete) return;

  try {
    await API.delete(`/api/rooms/${roomId}`);

    // remove from UI instantly
    setMyRooms((prev) => prev.filter((r) => r.roomId !== roomId));
  } catch (err) {
    alert("Failed to delete room");
  }
};

  const languages = ["javascript", "python", "c", "cpp", "java"];

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <span style={s.logo}>⚡ CodeNexus</span>
        <div style={s.userBadge}>
          <div style={s.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
          <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
            {user?.username}
          </span>
          <button
            style={s.logoutBtn}
            onClick={logout}
            onMouseEnter={(e) => {
              e.target.style.color = "var(--danger)";
              e.target.style.borderColor = "var(--danger)";
            }}
            onMouseLeave={(e) => {
              e.target.style.color = "var(--text-secondary)";
              e.target.style.borderColor = "var(--border)";
            }}
          >
            Sign out
          </button>
        </div>
      </nav>

      <main style={s.main}>
        <h1 style={s.heading}>Welcome back, {user?.username} 👋</h1>
        <p style={s.sub}>
          Create a new coding room or join an existing one to start
          collaborating.
        </p>

        <div style={s.grid}>
          {/* Create Room */}
          <div style={s.card}>
            <div style={s.cardTitle}>✦ Create Room</div>
            <div style={s.cardSub}>
              Start a new collaborative coding session
            </div>
            {createError && <div style={s.error}>{createError}</div>}
            <form onSubmit={handleCreate}>
              <label style={s.label}>Room Name</label>
              <input
                style={s.input}
                type="text"
                placeholder="My Awesome Project"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, name: e.target.value }))
                }
                onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />
              <label style={s.label}>Language</label>
              <select
                style={s.select}
                value={createForm.language}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, language: e.target.value }))
                }
              >
                {languages.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                style={s.btnPrimary}
                disabled={loadingCreate}
                onMouseEnter={(e) => (e.target.style.opacity = "0.85")}
                onMouseLeave={(e) => (e.target.style.opacity = "1")}
              >
                {loadingCreate ? "Creating..." : "Create Room →"}
              </button>
            </form>
          </div>

          {/* Join Room */}
          <div style={s.card}>
            <div style={s.cardTitle}>⬡ Join Room</div>
            <div style={s.cardSub}>
              Enter a room ID to join an existing session
            </div>
            {joinError && <div style={s.error}>{joinError}</div>}
            <form onSubmit={handleJoin}>
              <label style={s.label}>Room ID</label>
              <input
                style={s.input}
                type="text"
                placeholder="e.g. A1B2C3D4"
                value={joinId}
                onChange={(e) => setJoinId(e.target.value)}
                onFocus={(e) => (e.target.style.borderColor = "var(--accent2)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />
              <button
                type="submit"
                style={s.btnSecondary}
                disabled={loadingJoin}
                onMouseEnter={(e) => (e.target.style.opacity = "0.8")}
                onMouseLeave={(e) => (e.target.style.opacity = "1")}
              >
                {loadingJoin ? "Joining..." : "Join Room →"}
              </button>
            </form>
          </div>
        </div>

        {/* My Rooms */}
        <div style={s.sectionTitle}>
          <span>◈</span> My Rooms
        </div>
        <div style={s.roomList}>
          {myRooms.length === 0 ? (
            <div style={s.emptyState}>
              No rooms yet. Create your first room above!
            </div>
          ) : (
            myRooms.map((room) => (
              <div
                key={room.roomId}
                style={s.roomItem}
                onClick={() => navigate(`/room/${room.roomId}`)}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {room.name}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={s.roomId}>{room.roomId}</span>
                    <span style={s.langBadge}>{room.language}</span>
                  </div>
                </div>

                {/* DELETE BUTTON */}
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // ❗ VERY IMPORTANT
                    handleDelete(room.roomId);
                  }}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--danger)",
                    color: "var(--danger)",
                    padding: "4px 8px",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
