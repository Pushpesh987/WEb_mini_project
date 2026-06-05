"use client";

import { useState, useRef, useEffect } from "react";
import EmojiPicker from "./EmojiPicker";

export default function ChatInput({ onSend, onFileSelect, onTyping }) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const panelRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = ta.scrollHeight + "px";
    }
  }, [text]);

  // Close emoji panel on outside click
  useEffect(() => {
    function handleClick(e) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        !e.target.closest(".emoji-btn")
      ) {
        setEmojiOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  function handleSend() {
    if (!text.trim()) return;
    onSend(text);
    setText("");
    textareaRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput(e) {
    setText(e.target.value);
    onTyping();
  }

  function handleEmojiSelect(emoji) {
    setText((prev) => prev + emoji);
    textareaRef.current?.focus();
  }

  function handleFileClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Max file size is 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onFileSelect({
        file: reader.result,
        fileName: file.name,
        fileType: file.type,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="input-area" style={{ position: "relative" }}>
      <div ref={panelRef}>
        <EmojiPicker isOpen={emojiOpen} onSelect={handleEmojiSelect} />
      </div>

      <div className="input-row">
        <button
          className="input-btn emoji-btn"
          onClick={() => setEmojiOpen(!emojiOpen)}
          aria-label="Open emoji picker"
          id="emoji-btn"
        >
          😀
        </button>

        <textarea
          ref={textareaRef}
          className="msg-input"
          placeholder="Type an encrypted message..."
          rows={1}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          id="message-input"
        />

        <input
          type="file"
          ref={fileInputRef}
          hidden
          onChange={handleFileChange}
        />

        <button
          className="input-btn file-btn"
          onClick={handleFileClick}
          aria-label="Attach file"
          id="file-btn"
        >
          📎
        </button>

        <button
          className="input-btn send-btn"
          onClick={handleSend}
          aria-label="Send message"
          id="send-btn"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
