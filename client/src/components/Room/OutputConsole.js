import React, { useRef, useEffect } from "react";

export default function OutputConsole({ output, isExecuting, onClear }) {
  const consoleRef = useRef(null);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [output]);

  const s = {
    container: {
      height: 180, background: "#0d0d14",
      borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column",
      flexShrink: 0,
    },
    toolbar: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "6px 14px", borderBottom: "1px solid var(--border)",
      background: "var(--bg-secondary)",
    },
    title: {
      fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase",
      letterSpacing: 1.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 6,
    },
    indicator: (on) => ({
      width: 7, height: 7, borderRadius: "50%",
      background: on ? "var(--warning)" : "var(--border)",
      animation: on ? "pulse-glow 1s ease-in-out infinite" : "none",
    }),
    clearBtn: {
      background: "transparent", border: "none",
      color: "var(--text-muted)", cursor: "pointer",
      fontSize: 11, fontFamily: "var(--font-mono)",
      padding: "2px 6px",
    },
    output: {
      flex: 1, overflow: "auto", padding: "10px 16px",
      fontFamily: "var(--font-mono)", fontSize: 12.5,
      lineHeight: 1.7, color: "var(--text-secondary)",
      whiteSpace: "pre-wrap", wordBreak: "break-word",
    },
    empty: { color: "var(--text-muted)", fontStyle: "italic" },
  };

  const getOutputColor = (line) => {
    if (line.startsWith("❌") || line.includes("Error")) return "var(--danger)";
    if (line.startsWith("[System]")) return "var(--accent)";
    if (line.startsWith("⚙")) return "var(--warning)";
    return "var(--text-secondary)";
  };

  return (
    <div style={s.container}>
      <div style={s.toolbar}>
        <div style={s.title}>
          <span style={s.indicator(isExecuting)} />
          OUTPUT CONSOLE
        </div>
        <button
          style={s.clearBtn} onClick={onClear}
          onMouseEnter={(e) => (e.target.style.color = "var(--text-primary)")}
          onMouseLeave={(e) => (e.target.style.color = "var(--text-muted)")}
        >
          clear
        </button>
      </div>
      <div ref={consoleRef} style={s.output}>
        {!output ? (
          <span style={s.empty}>// Output will appear here after execution</span>
        ) : (
          output.split("\n").map((line, i) => (
            <div key={i} style={{ color: getOutputColor(line), minHeight: "1.5em" }}>
              {line || "\u00A0"}
            </div>
          ))
        )}
        {isExecuting && (
          <span style={{ color: "var(--warning)", animation: "blink 0.8s ease infinite" }}>▌</span>
        )}
      </div>
    </div>
  );
}
