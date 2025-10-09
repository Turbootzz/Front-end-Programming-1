import type {
  FileTypeStats,
  RateLimit,
  Repository,
  Contributor,
} from "../services/api";
import { RateLimitComponent } from "./components/RateLimitComponent";
import { RepositoryInfoComponent } from "./components/RepositoryInfoComponent";
import { ContributorsComponent } from "./components/ContributorsComponent";
import { FileStatsComponent } from "./components/FileStatsComponent";

/**
 * Manages all UI interactions and DOM manipulations
 * Delegates rendering to specialized components
 */
export class UIManager {
  private rateLimitComponent: RateLimitComponent;
  private repositoryInfoComponent: RepositoryInfoComponent;
  private contributorsComponent: ContributorsComponent;
  private fileStatsComponent: FileStatsComponent;

  private readonly elements: {
    githubTokenInput: HTMLInputElement;
    repoUrlInput: HTMLInputElement;
    rateLimitSection: HTMLElement;
    dashboardSection: HTMLElement;
    loadingDiv: HTMLElement;
    errorMessage: HTMLElement;
  };

  constructor() {
    // Initialize components
    this.rateLimitComponent = new RateLimitComponent("rate-limit-info");
    this.repositoryInfoComponent = new RepositoryInfoComponent("repo-details");
    this.contributorsComponent = new ContributorsComponent("contributors-list");
    this.fileStatsComponent = new FileStatsComponent("file-stats-content");

    this.elements = {
      githubTokenInput: document.getElementById(
        "github-token",
      ) as HTMLInputElement,
      repoUrlInput: document.getElementById("repo-url") as HTMLInputElement,
      rateLimitSection: document.getElementById(
        "rate-limit-section",
      ) as HTMLElement,
      dashboardSection: document.getElementById(
        "dashboard-section",
      ) as HTMLElement,
      loadingDiv: document.getElementById("loading") as HTMLElement,
      errorMessage: document.getElementById("error-message") as HTMLElement,
    };
  }

  /**
   * Sets up event listeners for forms and buttons
   * @param onTokenSave - Callback when token form is submitted
   * @param onRepoLoad - Callback when repo form is submitted
   * @param onThemeToggle - Callback when theme toggle is clicked
   */
  public setupEventListeners(
    onTokenSave: () => void,
    onRepoLoad: () => void,
    onThemeToggle: () => void,
  ): void {
    const tokenForm = document.getElementById("token-form") as HTMLFormElement;
    const repoForm = document.getElementById("repo-form") as HTMLFormElement;
    const themeToggle = document.getElementById(
      "theme-toggle",
    ) as HTMLButtonElement;

    tokenForm.addEventListener("submit", (e) => {
      e.preventDefault();
      onTokenSave();
    });

    repoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      onRepoLoad();
    });

    themeToggle.addEventListener("click", onThemeToggle);
  }

  /**
   * Updates the theme toggle button icon and aria-label
   * @param theme - Current theme ("light" or "dark")
   */
  public updateThemeButton(theme: "light" | "dark"): void {
    const themeIcon = document.querySelector(".theme-icon") as HTMLSpanElement;
    const themeToggle = document.getElementById(
      "theme-toggle",
    ) as HTMLButtonElement;

    if (themeIcon) {
      themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    }

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        `Switch to ${theme === "dark" ? "light" : "dark"} mode`,
      );
    }
  }

  public getTokenInput(): string {
    return this.elements.githubTokenInput.value.trim();
  }

  public setTokenInput(token: string): void {
    this.elements.githubTokenInput.value = token;
  }

  public getRepoUrl(): string {
    return this.elements.repoUrlInput.value.trim();
  }

  public showLoading(): void {
    this.elements.loadingDiv.style.display = "block";
  }

  public hideLoading(): void {
    this.elements.loadingDiv.style.display = "none";
  }

  public showError(message: string): void {
    this.elements.errorMessage.textContent = message;
    this.elements.errorMessage.style.display = "block";
  }

  public hideError(): void {
    this.elements.errorMessage.style.display = "none";
  }

  public showSuccess(message: string): void {
    const successDiv = document.createElement("div");
    successDiv.className = "success";
    successDiv.textContent = message;

    const configSection = document.querySelector(".config-section");
    configSection?.insertBefore(successDiv, configSection.firstChild);

    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }

  public showDashboard(): void {
    this.elements.dashboardSection.style.display = "block";
  }

  /**
   * Displays rate limit information using RateLimitComponent
   * @param rateLimit - Rate limit data
   */
  public displayRateLimit(rateLimit: RateLimit): void {
    this.elements.rateLimitSection.style.display = "block";
    this.rateLimitComponent.render(rateLimit);
  }

  /**
   * Displays repository information using RepositoryInfoComponent
   * @param repo - Repository data
   */
  public displayRepositoryInfo(repo: Repository): void {
    this.repositoryInfoComponent.render(repo);
  }

  /**
   * Displays contributors using ContributorsComponent
   * @param contributors - Array of contributor data
   */
  public displayContributors(contributors: Contributor[]): void {
    this.contributorsComponent.render(contributors);
  }

  /**
   * Displays file statistics using FileStatsComponent
   * @param stats - File type statistics
   */
  public displayFileStats(stats: FileTypeStats): void {
    this.fileStatsComponent.render(stats);
  }
}
