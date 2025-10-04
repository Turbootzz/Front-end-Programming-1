
export class CryptoService {
  private readonly encryptionKey: string;

  constructor() {
    this.encryptionKey = import.meta.env.VITE_ENCRYPTION_KEY || 'github-dashboard-key';
  }

  /**
   * Encrypt a token using XOR encryption
   */
  public encryptToken(token: string): string {
    return this.xorEncrypt(token, this.encryptionKey);
  }

  /**
   * Decrypt a token using XOR decryption
   */
  public decryptToken(encryptedToken: string): string {
    return this.xorDecrypt(encryptedToken, this.encryptionKey);
  }

  /**
   * Convert string to bytes
   */
  private stringToBytes(str: string): Uint8Array {
    const encoder = new TextEncoder();
    return encoder.encode(str);
  }

  /**
   * Convert bytes to string
   */
  private bytesToString(bytes: Uint8Array): string {
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  }

  /**
   * XOR encryption
   */
  private xorEncrypt(text: string, key: string): string {
    const textBytes = this.stringToBytes(text);
    const keyBytes = this.stringToBytes(key);
    const result = new Uint8Array(textBytes.length);

    for (let i = 0; i < textBytes.length; i++) {
      result[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    // Convert to base64 for storage
    return btoa(String.fromCharCode(...result));
  }

  /**
   * XOR decryption
   */
  private xorDecrypt(encrypted: string, key: string): string {
    try {
      // Decode from base64
      const encryptedBytes = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));
      const keyBytes = this.stringToBytes(key);
      const result = new Uint8Array(encryptedBytes.length);

      for (let i = 0; i < encryptedBytes.length; i++) {
        result[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
      }

      return this.bytesToString(result);
    } catch {
      return '';
    }
  }
}
