import { githubAPI } from "../services/api";
import { StorageManager } from "../services/StorageManager";
import { ThemeManager } from "../services/ThemeManager";
import { UIManager } from "../ui/UIManager";

export class DashboardController {
  private storageManager: StorageManager;
  private themeManager: ThemeManager;
  private uiManager: UIManager;

  constructor() {
    this.storageManager = new StorageManager();
    this.themeManager = new ThemeManager();
    this.uiManager = new UIManager();
    this.initialize();
  }

  // Initialize the dashboard and set up event listeners
  private initialize(): void {
    this.loadSavedToken();
    this.setupEventListeners();
  }

  // Load saved token from storage on page load
  private loadSavedToken(): void {
    const savedToken = this.storageManager.getToken();
    if (savedToken) {
      this.uiManager.setTokenInput(savedToken);
      githubAPI.setToken(savedToken);
    }
  }

  // Set up event listeners for forms and theme toggle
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

  // Handle theme toggle button click
  private handleThemeToggle(): void {
    const newTheme = this.themeManager.toggleTheme();
    this.updateThemeIcon();

    // Update aria-label for accessibility
    const themeToggle = document.getElementById(
      "theme-toggle",
    ) as HTMLButtonElement;
    themeToggle.setAttribute(
      "aria-label",
      `Switch to ${newTheme === "dark" ? "light" : "dark"} mode`,
    );
  }

  // Update theme toggle icon
  private updateThemeIcon(): void {
    const themeIcon = document.querySelector(
      ".theme-icon",
    ) as HTMLSpanElement;
    const effectiveTheme = this.themeManager.getEffectiveTheme();

    if (themeIcon) {
      themeIcon.textContent = effectiveTheme === "dark" ? "☀️" : "🌙";
    }
  }

  // Handle save token button click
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

  // Handle load dashboard button click
  private async handleLoadDashboard(): Promise<void> {
    const repoUrl = this.uiManager.getRepoUrl();

    if (!repoUrl) {
      this.uiManager.showError("Please enter a repository URL");
      return;
    }

    const parsed = githubAPI.parseRepoUrl(repoUrl);
    if (!parsed) {
      this.uiManager.showError(
        "Invalid repository URL. Use format: https://github.com/owner/repo or owner/repo",
      );
      return;
    }

    await this.loadDashboard(parsed.owner, parsed.repo);
  }

  // Load dashboard data for a repository
  private async loadDashboard(owner: string, repo: string): Promise<void> {
    this.uiManager.hideError();
    this.uiManager.showLoading();
    this.uiManager.showDashboard();

    try {
      // Fetch rate limit
      const rateLimit = await githubAPI.getRateLimit();
      this.uiManager.displayRateLimit(rateLimit);

      // Fetch repository info
      const repository = await githubAPI.getRepository(owner, repo);
      this.uiManager.displayRepositoryInfo(repository);

      // Fetch contributors
      const contributors = await githubAPI.getContributors(owner, repo);
      this.uiManager.displayContributors(contributors);

      // Fetch file type stats
      const fileStats = await githubAPI.getFileTypeStats(owner, repo);
      this.uiManager.displayFileStats(fileStats);

      this.uiManager.hideLoading();
    } catch (error) {
      this.uiManager.hideLoading();
      this.uiManager.showError(
        error instanceof Error
          ? error.message
          : "An error occurred while loading the dashboard",
      );
      console.error("Dashboard error:", error);
    }
  }
}
