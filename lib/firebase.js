import { initializeApp, getApps } from "firebase/app";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  update,
  remove,
  onDisconnect,
  query,
  orderByChild,
  limitToLast,
} from "firebase/database";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Lazy-init: only initialize once and only on the client
function getApp() {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApps()[0];
}

function getDb() {
  return getDatabase(getApp());
}

// ─── Room helpers ────────────────────────────────

export function messagesRef(room) {
  return ref(getDb(), `rooms/${room}/messages`);
}

export function typingRef(room) {
  return ref(getDb(), `rooms/${room}/typing`);
}

export function presenceRef(room) {
  return ref(getDb(), `rooms/${room}/presence`);
}

export function userTypingRef(room, username) {
  return ref(getDb(), `rooms/${room}/typing/${username}`);
}

export function userPresenceRef(room, username) {
  return ref(getDb(), `rooms/${room}/presence/${username}`);
}

// ─── Actions ─────────────────────────────────────

export function sendMessage(room, messageData) {
  const msgRef = push(messagesRef(room));
  return set(msgRef, {
    ...messageData,
    timestamp: Date.now(),
  });
}

export function editMessage(room, messageId, newMessage) {
  const msgRef = ref(getDb(), `rooms/${room}/messages/${messageId}`);
  return update(msgRef, {
    message: newMessage,
    edited: true,
  });
}

export function deleteMessage(room, messageId) {
  const msgRef = ref(getDb(), `rooms/${room}/messages/${messageId}`);
  return update(msgRef, {
    deleted: true,
    message: null,
    file: null,
  });
}

export function markDelivered(room, messageId) {
  const msgRef = ref(getDb(), `rooms/${room}/messages/${messageId}`);
  return update(msgRef, { delivered: true });
}

export function setTyping(room, username, isTyping) {
  const uRef = userTypingRef(room, username);
  if (isTyping) {
    set(uRef, true);
  } else {
    remove(uRef);
  }
}

export function joinRoom(room, username) {
  const uRef = userPresenceRef(room, username);
  set(uRef, true);
  onDisconnect(uRef).remove();

  // Also clean up typing on disconnect
  const tRef = userTypingRef(room, username);
  onDisconnect(tRef).remove();
}

export function leaveRoom(room, username) {
  const uRef = userPresenceRef(room, username);
  remove(uRef);
  const tRef = userTypingRef(room, username);
  remove(tRef);
}

export function sendSystemMessage(room, message) {
  const msgRef = push(messagesRef(room));
  return set(msgRef, {
    type: "system",
    message,
    timestamp: Date.now(),
  });
}

// ─── Re-exports ──────────────────────────────────

export {
  onValue,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  query,
  orderByChild,
  limitToLast,
  ref,
};
