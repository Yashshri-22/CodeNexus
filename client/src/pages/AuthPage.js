import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

// Inline styles only (no styled-components dep) — pure CSS-in-JS
const styles = {
  page: {
    minHeight: "100vh",
    background: "var(--bg-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    fontFamily: "var(--font-mono)",
  },
  grid: {
    position: "absolute", inset: 0, opacity: 0.04,
    backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
  },
  glow: {
    position: "absolute", width: 600, height: 600, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(108,99,255,0.12) 0%, transparent 70%)",
    top: "50%", left: "50%", transform: "translate(-50%, -50%)", pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1, width: "100%", maxWidth: 420,
    background: "var(--bg-card)", border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)", padding: "40px",
    boxShadow: "0 0 60px rgba(108,99,255,0.1), var(--shadow)",
    animation: "fadeIn 0.4s ease forwards",
  },
  logo: {
    display: "flex", alignItems: "center", gap: 10, marginBottom: 32,
  },
  logoIcon: {
    width: 36, height: 36,
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 18,
  },
  logoText: {
    fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22,
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    letterSpacing: "-0.5px",
  },
  tabs: {
    display: "flex", marginBottom: 28,
    background: "var(--bg-secondary)", borderRadius: "var(--radius)",
    padding: 4,
  },
  tab: (active) => ({
    flex: 1, padding: "8px 0", border: "none", cursor: "pointer",
    borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 500,
    transition: "all 0.2s",
    background: active ? "var(--accent)" : "transparent",
    color: active ? "#fff" : "var(--text-secondary)",
  }),
  label: {
    display: "block", fontSize: 11, color: "var(--text-secondary)",
    marginBottom: 6, textTransform: "uppercase", letterSpacing: 1,
  },
  input: {
    width: "100%", padding: "11px 14px",
    background: "var(--bg-secondary)", border: "1px solid var(--border)",
    borderRadius: "var(--radius)", color: "var(--text-primary)",
    fontFamily: "var(--font-mono)", fontSize: 14, outline: "none",
    transition: "border-color 0.2s",
    marginBottom: 16,
  },
  btn: {
    width: "100%", padding: "13px", marginTop: 4,
    background: "linear-gradient(135deg, var(--accent), #5a52e0)",
    border: "none", borderRadius: "var(--radius)", color: "#fff",
    fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15,
    cursor: "pointer", letterSpacing: 0.5, transition: "opacity 0.2s, transform 0.1s",
  },
  error: {
    background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)",
    borderRadius: "var(--radius)", padding: "10px 14px",
    color: "var(--danger)", fontSize: 13, marginBottom: 16,
  },
  footer: {
    marginTop: 24, textAlign: "center", color: "var(--text-muted)", fontSize: 12,
  },
};

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        if (!form.username.trim()) { setError("Username is required"); setLoading(false); return; }
        await register(form.username, form.email, form.password);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.grid} />
      <div style={styles.glow} />
      <div style={styles.card}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚡</div>
          <span style={styles.logoText}>CodeNexus</span>
        </div>

        <div style={styles.tabs}>
          <button style={styles.tab(mode === "login")} onClick={() => { setMode("login"); setError(""); }}>
            Sign In
          </button>
          <button style={styles.tab(mode === "register")} onClick={() => { setMode("register"); setError(""); }}>
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div style={styles.error}>⚠ {error}</div>}

          {mode === "register" && (
            <div>
              <label style={styles.label}>Username</label>
              <input
                style={styles.input} name="username" type="text"
                placeholder="coolcoder42" value={form.username}
                onChange={handleChange} required autoComplete="username"
                onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />
            </div>
          )}

          <div>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input} name="email" type="email"
              placeholder="you@example.com" value={form.email}
              onChange={handleChange} required autoComplete="email"
              onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
          </div>

          <div>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input} name="password" type="password"
              placeholder="••••••••" value={form.password}
              onChange={handleChange} required autoComplete="current-password"
              onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
          </div>

          <button
            type="submit" style={styles.btn} disabled={loading}
            onMouseEnter={(e) => (e.target.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.target.style.opacity = "1")}
          >
            {loading ? "..." : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </form>

        <div style={styles.footer}>
          Real-time collaborative coding platform
        </div>
      </div>
    </div>
  );
}
