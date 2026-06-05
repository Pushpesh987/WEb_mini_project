"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [loading, setLoading] = useState(false);

  // Apply saved theme
  useEffect(() => {
    const saved = localStorage.getItem("cipher-theme") || "dark";
    if (saved === "light") {
      document.body.classList.add("light-mode");
    }
  }, []);

  function handleJoin(e) {
    e.preventDefault();
    if (!username.trim() || !room.trim()) return;

    setLoading(true);
    const params = new URLSearchParams({
      user: username.trim(),
      room: room.trim(),
    });
    router.push(`/chat?${params.toString()}`);
  }

  return (
    <div className="landing-bg" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="landing-card" style={{ width: "100%", maxWidth: "440px", padding: "48px 40px", margin: "20px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div
            style={{
              fontSize: "52px",
              marginBottom: "12px",
              animation: "float 3s ease-in-out infinite",
            }}
          >
            🔐
          </div>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: "800",
              letterSpacing: "-0.03em",
              marginBottom: "8px",
            }}
          >
            Cipher Meet
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: "var(--text-muted)",
              lineHeight: "1.5",
            }}
          >
            End-to-end encrypted chat rooms.
            <br />
            No sign-up required.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleJoin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label
              htmlFor="username-input"
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--text-muted)",
                display: "block",
                marginBottom: "6px",
              }}
            >
              YOUR NAME
            </label>
            <input
              id="username-input"
              type="text"
              className="landing-input"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              maxLength={30}
            />
          </div>

          <div>
            <label
              htmlFor="room-input"
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--text-muted)",
                display: "block",
                marginBottom: "6px",
              }}
            >
              ROOM CODE
            </label>
            <input
              id="room-input"
              type="text"
              className="landing-input"
              placeholder="Enter room code"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              maxLength={30}
            />
          </div>

          <button
            type="submit"
            className="join-btn"
            disabled={!username.trim() || !room.trim() || loading}
            id="join-btn"
            style={{ marginTop: "8px" }}
          >
            {loading ? "Joining..." : "Join Room →"}
          </button>
        </form>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            marginTop: "28px",
            fontSize: "12px",
            color: "var(--text-muted)",
            opacity: 0.6,
          }}
        >
          Messages are encrypted using AES-256
          <br />
          <span style={{ fontSize: "11px" }}>
            Powered by Firebase • Deployed on Vercel
          </span>
        </div>
      </div>
    </div>
  );
}
