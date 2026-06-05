"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import ChatBubble from "@/components/ChatBubble";
import ChatInput from "@/components/ChatInput";
import { deriveKey, encryptMessage, decryptMessage } from "@/lib/crypto";
import {
  messagesRef,
  typingRef,
  presenceRef,
  joinRoom,
  leaveRoom,
  sendMessage,
  editMessage as fbEditMessage,
  deleteMessage as fbDeleteMessage,
  markDelivered,
  setTyping,
  sendSystemMessage,
  onValue,
  onChildAdded,
} from "@/lib/firebase";

function ChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = searchParams.get("user");
  const room = searchParams.get("room");

  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [secretKey, setSecretKey] = useState("");

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const initialLoadRef = useRef(true);

  // Redirect if no user/room
  useEffect(() => {
    if (!username || !room) {
      router.push("/");
    }
  }, [username, room, router]);

  // Derive encryption key
  useEffect(() => {
    if (room) {
      setSecretKey(deriveKey(room));
    }
  }, [room]);

  // Join room + setup presence
  useEffect(() => {
    if (!room || !username) return;

    joinRoom(room, username);
    sendSystemMessage(room, `🟢 ${username} joined the room`);

    // Handle page unload
    function handleUnload() {
      sendSystemMessage(room, `🔴 ${username} left the room`);
      leaveRoom(room, username);
    }

    window.addEventListener("beforeunload", handleUnload);

    return () => {
      handleUnload();
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [room, username]);

  // Listen for messages
  useEffect(() => {
    if (!room || !secretKey) return;

    const msgRef = messagesRef(room);
    const unsub = onValue(msgRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setMessages([]);
        return;
      }

      const msgList = Object.entries(data).map(([id, msg]) => {
        let decryptedMsg = msg.message;
        let decryptedFileName = msg.fileName;

        // Decrypt text messages
        if (msg.type !== "system" && msg.message && !msg.deleted) {
          decryptedMsg = decryptMessage(msg.message, secretKey);
        }

        // Decrypt file names
        if (msg.fileName && !msg.deleted) {
          decryptedFileName = decryptMessage(msg.fileName, secretKey);
        }

        // Mark as delivered if from someone else
        if (msg.user && msg.user !== username && !msg.delivered && !msg.deleted) {
          markDelivered(room, id);
        }

        return {
          id,
          ...msg,
          message: decryptedMsg,
          fileName: decryptedFileName,
        };
      });

      msgList.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
      setMessages(msgList);
      initialLoadRef.current = false;
    });

    return () => unsub();
  }, [room, secretKey, username]);

  // Listen for presence (user count)
  useEffect(() => {
    if (!room) return;

    const presRef = presenceRef(room);
    const unsub = onValue(presRef, (snapshot) => {
      const data = snapshot.val();
      setUserCount(data ? Object.keys(data).length : 0);
    });

    return () => unsub();
  }, [room]);

  // Listen for typing
  useEffect(() => {
    if (!room) return;

    const typRef = typingRef(room);
    const unsub = onValue(typRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setTypingUsers([]);
        return;
      }
      const users = Object.keys(data).filter((u) => u !== username);
      setTypingUsers(users);
    });

    return () => unsub();
  }, [room, username]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ─── Handlers ────────────────────────────────

  const handleSend = useCallback(
    (text) => {
      if (!text.trim() || !secretKey) return;

      const encrypted = encryptMessage(text, secretKey);
      sendMessage(room, {
        user: username,
        message: encrypted,
        type: "text",
        delivered: false,
        edited: false,
        deleted: false,
      });

      // Stop typing
      setTyping(room, username, false);
    },
    [room, username, secretKey]
  );

  const handleFileSelect = useCallback(
    ({ file, fileName, fileType }) => {
      if (!secretKey) return;

      const encryptedName = encryptMessage(fileName, secretKey);
      const type = fileType.startsWith("image") ? "image" : "file";

      sendMessage(room, {
        user: username,
        file,
        fileName: encryptedName,
        type,
        delivered: false,
        edited: false,
        deleted: false,
      });
    },
    [room, username, secretKey]
  );

  const handleEdit = useCallback(
    (msgData) => {
      const newText = prompt("Edit message:", msgData.message);
      if (!newText || newText === msgData.message) return;

      const encrypted = encryptMessage(newText, secretKey);
      fbEditMessage(room, msgData.id, encrypted);
    },
    [room, secretKey]
  );

  const handleDelete = useCallback(
    (msgData) => {
      fbDeleteMessage(room, msgData.id);
    },
    [room]
  );

  const handleTyping = useCallback(() => {
    setTyping(room, username, true);

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(room, username, false);
    }, 1500);
  }, [room, username]);

  // ─── Render ──────────────────────────────────

  if (!username || !room) return null;

  return (
    <div className="chat-container">
      <Header userCount={userCount} room={room} />

      <div className="messages-area" id="messages-area">
        {messages.length === 0 && (
          <div
            style={{
              textAlign: "center",
              color: "var(--text-muted)",
              marginTop: "40px",
              animation: "fadeIn 0.5s ease",
            }}
          >
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
            <div style={{ fontSize: "15px", fontWeight: "500" }}>
              No messages yet
            </div>
            <div style={{ fontSize: "13px", opacity: 0.6, marginTop: "4px" }}>
              Start the conversation!
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            data={msg}
            isMe={msg.user === username}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator */}
      <div className="typing-bar">
        {typingUsers.length > 0 && (
          <span>
            {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"}{" "}
            typing
            <span className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </span>
        )}
      </div>

      <ChatInput
        onSend={handleSend}
        onFileSelect={handleFileSelect}
        onTyping={handleTyping}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            background: "var(--bg)",
            color: "var(--text)",
            fontSize: "16px",
          }}
        >
          Loading chat...
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
