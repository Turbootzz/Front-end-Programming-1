/**
 * Service for encrypting and decrypting sensitive data
 * Uses XOR encryption with Base64 encoding for token storage
 */
export class CryptoService {
  private readonly encryptionKey: string;

  /**
   * Creates a new CryptoService instance
   * Uses VITE_ENCRYPTION_KEY environment variable or falls back to default
   */
  constructor() {
    this.encryptionKey =
      import.meta.env.VITE_ENCRYPTION_KEY || "github-dashboard-key";
  }

  /**
   * Encrypts a token using XOR encryption
   * @param token - Plain text token to encrypt
   * @returns Base64 encoded encrypted token
   */
  public encryptToken(token: string): string {
    return this.xorEncrypt(token, this.encryptionKey);
  }

  /**
   * Decrypts an encrypted token using XOR decryption
   * @param encryptedToken - Base64 encoded encrypted token
   * @returns Decrypted plain text token, or empty string if decryption fails
   */
  public decryptToken(encryptedToken: string): string {
    return this.xorDecrypt(encryptedToken, this.encryptionKey);
  }

  /**
   * Converts a string to a byte array
   * @param str - String to convert
   * @returns Uint8Array of bytes
   */
  private stringToBytes(str: string): Uint8Array {
    const encoder = new TextEncoder();
    return encoder.encode(str);
  }

  /**
   * Converts a byte array to a string
   * @param bytes - Byte array to convert
   * @returns Decoded string
   */
  private bytesToString(bytes: Uint8Array): string {
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  }

  /**
   * Performs XOR encryption on text with a key
   * @param text - Plain text to encrypt
   * @param key - Encryption key
   * @returns Base64 encoded encrypted string
   */
  private xorEncrypt(text: string, key: string): string {
    const textBytes = this.stringToBytes(text);
    const keyBytes = this.stringToBytes(key);
    const result = new Uint8Array(textBytes.length);

    for (let i = 0; i < textBytes.length; i++) {
      result[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    return btoa(String.fromCharCode(...result));
  }

  /**
   * Performs XOR decryption on encrypted text with a key
   * @param encrypted - Base64 encoded encrypted string
   * @param key - Decryption key (must match encryption key)
   * @returns Decrypted plain text, or empty string on error
   */
  private xorDecrypt(encrypted: string, key: string): string {
    try {
      const encryptedBytes = Uint8Array.from(atob(encrypted), (c) =>
        c.charCodeAt(0),
      );
      const keyBytes = this.stringToBytes(key);
      const result = new Uint8Array(encryptedBytes.length);

      for (let i = 0; i < encryptedBytes.length; i++) {
        result[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
      }

      return this.bytesToString(result);
    } catch {
      return "";
    }
  }
}
