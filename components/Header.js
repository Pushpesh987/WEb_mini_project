"use client";

import { useState, useEffect } from "react";

export default function Header({ userCount, room }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const saved = localStorage.getItem("cipher-theme") || "dark";
    setTheme(saved);
    if (saved === "light") {
      document.body.classList.add("light-mode");
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("cipher-theme", next);
    if (next === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
  }

  return (
    <div className="chat-header">
      <h1>
        <span>🔐</span>
        <span>Cipher Meet</span>
      </h1>

      <div className="header-info">
        <div className="user-count">
          <span className="dot"></span>
          <span>{userCount} online</span>
        </div>

        <div
          style={{
            fontSize: "12px",
            color: "var(--text-muted)",
            background: "var(--input-bg)",
            padding: "6px 12px",
            borderRadius: "20px",
          }}
        >
          Room: <strong>{room}</strong>
        </div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          id="theme-toggle-btn"
        >
          {theme === "dark" ? "🌙" : "☀️"}
        </button>
      </div>
    </div>
  );
}
