"use client";

export default function EmojiPicker({ isOpen, onSelect }) {
  const emojis = [
    "😀", "😂", "😍", "😎",
    "😭", "🔥", "❤️", "👍",
    "🎉", "🥶", "🤯", "😈",
    "🙏", "💀", "🥳", "😤",
  ];

  if (!isOpen) return null;

  return (
    <div className="emoji-panel" id="emoji-panel">
      {emojis.map((emoji) => (
        <span
          key={emoji}
          onClick={() => onSelect(emoji)}
          role="button"
          aria-label={`Emoji ${emoji}`}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}
