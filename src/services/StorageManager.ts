import { CryptoService } from "../utils/crypto";

/**
 * Manages secure storage of GitHub tokens in localStorage
 * Tokens are encrypted before storage using CryptoService
 */
export class StorageManager {
  private readonly TOKEN_KEY = "github_token";
  private cryptoService: CryptoService;

  /**
   * Creates a new StorageManager instance
   * Initializes the CryptoService for token encryption
   */
  constructor() {
    this.cryptoService = new CryptoService();
  }

  /**
   * Saves a GitHub token to encrypted localStorage
   * @param token - GitHub personal access token to save
   * @throws {Error} If token is empty or invalid
   */
  public saveToken(token: string): void {
    if (!token || token.trim() === "") {
      throw new Error("Token cannot be empty");
    }
    const encryptedToken = this.cryptoService.encryptToken(token);
    localStorage.setItem(this.TOKEN_KEY, encryptedToken);
  }

  /**
   * Retrieves and decrypts the GitHub token from localStorage
   * @returns Decrypted token string, or null if no token is stored
   */
  public getToken(): string | null {
    const encryptedToken = localStorage.getItem(this.TOKEN_KEY);
    if (!encryptedToken) {
      return null;
    }
    return this.cryptoService.decryptToken(encryptedToken);
  }

  /**
   * Removes the GitHub token from localStorage
   */
  public clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
