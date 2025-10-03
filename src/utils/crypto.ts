// Simple encryption/decryption utility for localStorage
// Note: This provides basic obfuscation but is NOT cryptographically secure
// True security requires server-side encryption

const ENCRYPTION_KEY = 'github-dashboard-key-2024';

function stringToBytes(str: string): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(str);
}

function bytesToString(bytes: Uint8Array): string {
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

function xorEncrypt(text: string, key: string): string {
  const textBytes = stringToBytes(text);
  const keyBytes = stringToBytes(key);
  const result = new Uint8Array(textBytes.length);

  for (let i = 0; i < textBytes.length; i++) {
    result[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
  }

  // Convert to base64 for storage
  return btoa(String.fromCharCode(...result));
}

function xorDecrypt(encrypted: string, key: string): string {
  try {
    // Decode from base64
    const encryptedBytes = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));
    const keyBytes = stringToBytes(key);
    const result = new Uint8Array(encryptedBytes.length);

    for (let i = 0; i < encryptedBytes.length; i++) {
      result[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    return bytesToString(result);
  } catch {
    return '';
  }
}

export function encryptToken(token: string): string {
  return xorEncrypt(token, ENCRYPTION_KEY);
}

export function decryptToken(encryptedToken: string): string {
  return xorDecrypt(encryptedToken, ENCRYPTION_KEY);
}
