import { githubAPI } from "../services/api";
import { StorageManager } from "../services/StorageManager";
import { ThemeManager } from "../services/ThemeManager";
import { UIManager } from "../ui/UIManager";

/**
 * Main controller for the GitHub Dashboard application
 * Manages coordination between storage, theme, UI, and API services
 */
export class DashboardController {
  private storageManager: StorageManager;
  private themeManager: ThemeManager;
  private uiManager: UIManager;

  /**
   * Creates a new DashboardController instance
   * Initializes all service managers and sets up the application
   */
  constructor() {
    this.storageManager = new StorageManager();
    this.themeManager = new ThemeManager();
    this.uiManager = new UIManager();
    this.initialize();
  }

  /**
   * Initializes the dashboard and sets up event listeners
   * Called automatically during construction
   */
  private initialize(): void {
    this.loadSavedToken();
    this.setupEventListeners();
  }

  /**
   * Loads saved GitHub token from storage and populates the input field
   * If a token exists, it is automatically set in the API service
   */
  private loadSavedToken(): void {
    const savedToken = this.storageManager.getToken();
    if (savedToken) {
      this.uiManager.setTokenInput(savedToken);
      githubAPI.setToken(savedToken);
    }
  }

  /**
   * Sets up event listeners for forms and theme toggle button
   * Handles token submission, repository loading, and theme switching
   */
  private setupEventListeners(): void {
    const tokenForm = document.getElementById("token-form") as HTMLFormElement;
    const repoForm = document.getElementById("repo-form") as HTMLFormElement;
    const themeToggle = document.getElementById(
      "theme-toggle",
    ) as HTMLButtonElement;

    tokenForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSaveToken();
    });

    repoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleLoadDashboard();
    });

    themeToggle.addEventListener("click", () => this.handleThemeToggle());

    // Update icon on load
    this.updateThemeIcon();
  }

  /**
   * Handles theme toggle button click
   * Switches between light and dark modes and updates accessibility attributes
   */
  private handleThemeToggle(): void {
    const newTheme = this.themeManager.toggleTheme();
    this.updateThemeIcon();

    const themeToggle = document.getElementById(
      "theme-toggle",
    ) as HTMLButtonElement;
    themeToggle.setAttribute(
      "aria-label",
      `Switch to ${newTheme === "dark" ? "light" : "dark"} mode`,
    );
  }

  /**
   * Updates the theme toggle button icon based on current theme
   * Shows sun (☀️) in dark mode, moon (🌙) in light mode
   */
  private updateThemeIcon(): void {
    const themeIcon = document.querySelector(".theme-icon") as HTMLSpanElement;
    const effectiveTheme = this.themeManager.getEffectiveTheme();

    if (themeIcon) {
      themeIcon.textContent = effectiveTheme === "dark" ? "☀️" : "🌙";
    }
  }

  /**
   * Handles saving the GitHub token to local storage
   * Validates token input and shows success or error messages
   * @throws {Error} If token is invalid or storage operation fails
   */
  private handleSaveToken(): void {
    try {
      const token = this.uiManager.getTokenInput();

      if (!token) {
        this.uiManager.showError("Please enter a valid token");
        return;
      }

      this.storageManager.saveToken(token);
      githubAPI.setToken(token);
      this.uiManager.showSuccess("Token saved successfully!");
    } catch (error) {
      this.uiManager.showError(
        error instanceof Error ? error.message : "Failed to save token",
      );
    }
  }

  /**
   * Handles repository URL submission
   * Validates and parses the URL, then loads dashboard data
   * @returns Promise that resolves when dashboard loading is complete
   */
  private handleLoadDashboard(): Promise<void> {
    const repoUrl = this.uiManager.getRepoUrl();

    if (!repoUrl) {
      this.uiManager.showError("Please enter a repository URL");
      return Promise.resolve();
    }

    const parsed = githubAPI.parseRepoUrl(repoUrl);
    if (!parsed) {
      this.uiManager.showError(
        "Invalid repository URL. Use format: https://github.com/owner/repo or owner/repo",
      );
      return Promise.resolve();
    }

    return this.loadDashboard(parsed.owner, parsed.repo);
  }

  /**
   * Loads and displays dashboard data for a GitHub repository
   * Fetches rate limit, repository info, contributors, and file statistics
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @returns Promise that resolves when all data is loaded and displayed
   */
  private loadDashboard(owner: string, repo: string): Promise<void> {
    this.uiManager.hideError();
    this.uiManager.showLoading();
    this.uiManager.showDashboard();

    return githubAPI
      .getRateLimit()
      .then((rateLimit) => {
        this.uiManager.displayRateLimit(rateLimit);
        return githubAPI.getRepository(owner, repo);
      })
      .then((repository) => {
        this.uiManager.displayRepositoryInfo(repository);
        return githubAPI.getContributors(owner, repo);
      })
      .then((contributors) => {
        this.uiManager.displayContributors(contributors);
        return githubAPI.getFileTypeStats(owner, repo);
      })
      .then((fileStats) => {
        this.uiManager.displayFileStats(fileStats);
        this.uiManager.hideLoading();
      })
      .catch((error) => {
        this.uiManager.hideLoading();
        this.uiManager.showError(
          error instanceof Error
            ? error.message
            : "An error occurred while loading the dashboard",
        );
        console.error("Dashboard error:", error);
      });
  }
}
