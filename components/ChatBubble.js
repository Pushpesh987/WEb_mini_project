"use client";

import FileMessage from "./FileMessage";

function escapeHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default function ChatBubble({
  data,
  isMe,
  onEdit,
  onDelete,
}) {
  // System message
  if (data.type === "system") {
    return <div className="system-msg">{data.message}</div>;
  }

  // Deleted message
  if (data.deleted) {
    return (
      <div className={`bubble ${isMe ? "me" : "other"} deleted`}>
        <div className="sender">{data.user}</div>
        <div className="content">
          <em>🚫 This message was deleted</em>
        </div>
      </div>
    );
  }

  const isFile = data.type === "image" || data.type === "file";
  const time = data.timestamp
    ? new Date(data.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className={`bubble ${isMe ? "me" : "other"}`} id={`msg-${data.id}`}>
      <div className="sender">{data.user}</div>

      {isFile ? (
        <FileMessage data={data} isMe={isMe} />
      ) : (
        <div className="content">
          <pre>{escapeHTML(data.message || "")}</pre>
        </div>
      )}

      <div className="meta">
        {data.edited && <span className="edited-tag">(edited)</span>}
        <span className="time">{time}</span>

        {isMe && (
          <>
            <div className="actions">
              {!isFile && (
                <button onClick={() => onEdit(data)} title="Edit">
                  ✏️
                </button>
              )}
              <button onClick={() => onDelete(data)} title="Delete">
                🗑️
              </button>
            </div>
            <span className={`tick ${data.delivered ? "delivered" : ""}`}>
              {data.delivered ? "✔✔" : "✔"}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
