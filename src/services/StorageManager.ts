import { CryptoService } from '../utils/crypto';

export class StorageManager {
  private readonly TOKEN_KEY = 'github_token';
  private cryptoService: CryptoService;

  constructor() {
    this.cryptoService = new CryptoService();
  }

  /**
   * Save GitHub token to encrypted localStorage
   */
  public saveToken(token: string): void {
    if (!token || token.trim() === '') {
      throw new Error('Token cannot be empty');
    }
    const encryptedToken = this.cryptoService.encryptToken(token);
    localStorage.setItem(this.TOKEN_KEY, encryptedToken);
  }

  /**
   * Retrieve GitHub token from encrypted localStorage
   */
  public getToken(): string | null {
    const encryptedToken = localStorage.getItem(this.TOKEN_KEY);
    if (!encryptedToken) {
      return null;
    }
    return this.cryptoService.decryptToken(encryptedToken);
  }

  /**
   * Remove GitHub token from localStorage
   */
  public clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
