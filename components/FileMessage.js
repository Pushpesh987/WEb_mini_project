"use client";

export default function FileMessage({ data, isMe }) {
  if (!data.file) return null;

  const isImage = data.type === "image";

  if (isImage) {
    return (
      <div className="content">
        <img
          src={data.file}
          alt={data.fileName || "Shared image"}
          className="file-image"
          onClick={() => {
            const w = window.open("");
            w.document.write(`<img src="${data.file}" style="max-width:100%"/>`);
          }}
        />
      </div>
    );
  }

  return (
    <div className="content">
      <a
        href={data.file}
        download={data.fileName || "file"}
        className="file-link"
        onClick={(e) => {
          e.preventDefault();
          const a = document.createElement("a");
          a.href = data.file;
          a.download = data.fileName || "file";
          a.click();
        }}
      >
        <span className="file-icon">📥</span>
        <div>
          <div className="file-name">{data.fileName || "File"}</div>
          <div className="file-hint">Click to download</div>
        </div>
      </a>
    </div>
  );
}
