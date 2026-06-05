import CryptoJS from "crypto-js";

/**
 * Derive AES key from room code using PBKDF2
 */
export function deriveKey(room) {
  return CryptoJS.PBKDF2(room, "ciphermeet", {
    keySize: 256 / 32,
    iterations: 1000,
  }).toString();
}

/**
 * AES encrypt a plaintext message
 */
export function encryptMessage(message, secretKey) {
  return CryptoJS.AES.encrypt(message, secretKey).toString();
}

/**
 * AES decrypt a ciphertext
 */
export function decryptMessage(cipher, secretKey) {
  try {
    const bytes = CryptoJS.AES.decrypt(cipher, secretKey);
    const result = bytes.toString(CryptoJS.enc.Utf8);
    return result || "[Decryption Failed]";
  } catch {
    return "[Decryption Failed]";
  }
}
