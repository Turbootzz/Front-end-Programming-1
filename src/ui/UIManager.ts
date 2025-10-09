import type {
  FileTypeStats,
  RateLimit,
  Repository,
  Contributor,
} from "../services/api";
import {
  formatDate,
  formatTime,
  formatUnixTime,
  calculatePercentage,
  pluralize,
  formatNumber,
} from "../utils/formatters";

/**
 * Manages all UI interactions and DOM manipulations
 * Responsible for displaying data and handling user feedback
 */
export class UIManager {
  private readonly elements: {
    githubTokenInput: HTMLInputElement;
    repoUrlInput: HTMLInputElement;
    rateLimitSection: HTMLElement;
    rateLimitInfo: HTMLElement;
    dashboardSection: HTMLElement;
    loadingDiv: HTMLElement;
    repoDetails: HTMLElement;
    contributorsList: HTMLElement;
    fileStatsContent: HTMLElement;
    errorMessage: HTMLElement;
  };

  constructor() {
    this.elements = {
      githubTokenInput: document.getElementById(
        "github-token",
      ) as HTMLInputElement,
      repoUrlInput: document.getElementById("repo-url") as HTMLInputElement,
      rateLimitSection: document.getElementById(
        "rate-limit-section",
      ) as HTMLElement,
      rateLimitInfo: document.getElementById("rate-limit-info") as HTMLElement,
      dashboardSection: document.getElementById(
        "dashboard-section",
      ) as HTMLElement,
      loadingDiv: document.getElementById("loading") as HTMLElement,
      repoDetails: document.getElementById("repo-details") as HTMLElement,
      contributorsList: document.getElementById(
        "contributors-list",
      ) as HTMLElement,
      fileStatsContent: document.getElementById(
        "file-stats-content",
      ) as HTMLElement,
      errorMessage: document.getElementById("error-message") as HTMLElement,
    };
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

  public displayRateLimit(rateLimit: RateLimit): void {
    this.elements.rateLimitSection.style.display = "block";

    const percentage = calculatePercentage(
      rateLimit.remaining,
      rateLimit.limit,
    );
    const resetTime = formatUnixTime(rateLimit.reset);

    this.elements.rateLimitInfo.textContent = "";

    const infoContainer = document.createElement("div");
    infoContainer.className = "rate-limit-info";

    const remainingItem = this.createRateLimitItem(
      "Remaining Requests:",
      `${rateLimit.remaining} / ${rateLimit.limit}`,
    );
    const usageItem = this.createRateLimitItem(
      "Usage:",
      `${percentage}% remaining`,
    );
    const resetItem = this.createRateLimitItem("Resets at:", resetTime);

    infoContainer.appendChild(remainingItem);
    infoContainer.appendChild(usageItem);
    infoContainer.appendChild(resetItem);

    this.elements.rateLimitInfo.appendChild(infoContainer);
  }

  public displayRepositoryInfo(repo: Repository): void {
    const createdDateStr = formatDate(repo.created_at);
    const createdTimeStr = formatTime(repo.created_at);
    const starsFormatted = formatNumber(repo.stargazers_count);
    const forksFormatted = formatNumber(repo.forks_count);

    this.elements.repoDetails.textContent = "";

    const grid = document.createElement("div");
    grid.className = "repo-details-grid";

    grid.appendChild(this.createDetailItem("Repository Name", repo.full_name));
    grid.appendChild(
      this.createDetailItem(
        "Created At",
        `${createdDateStr} at ${createdTimeStr}`,
      ),
    );
    grid.appendChild(
      this.createDetailItem(
        "Description",
        repo.description || "No description available",
      ),
    );
    grid.appendChild(
      this.createDetailItem(
        "Primary Language",
        repo.language || "Not specified",
      ),
    );
    grid.appendChild(this.createDetailItem("Stars", starsFormatted));
    grid.appendChild(this.createDetailItem("Forks", forksFormatted));

    const urlItem = document.createElement("div");
    urlItem.className = "repo-detail-item";
    const urlStrong = document.createElement("strong");
    urlStrong.textContent = "URL";
    const urlSpan = document.createElement("span");
    const urlLink = document.createElement("a");
    urlLink.href = repo.html_url;
    urlLink.target = "_blank";
    urlLink.style.color = "var(--secondary-color)";
    urlLink.textContent = repo.html_url;
    urlSpan.appendChild(urlLink);
    urlItem.appendChild(urlStrong);
    urlItem.appendChild(urlSpan);
    grid.appendChild(urlItem);

    this.elements.repoDetails.appendChild(grid);
  }

  public displayContributors(contributors: Contributor[]): void {
    this.elements.contributorsList.textContent = "";

    if (contributors.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No contributors found.";
      this.elements.contributorsList.appendChild(message);
      return;
    }

    const INITIAL_DISPLAY_COUNT = 12;
    const hasMoreContributors = contributors.length > INITIAL_DISPLAY_COUNT;

    const grid = document.createElement("div");
    grid.className = "contributors-grid";

    // Display initial set of contributors
    const initialContributors = hasMoreContributors
      ? contributors.slice(0, INITIAL_DISPLAY_COUNT)
      : contributors;

    initialContributors.forEach((contributor) => {
      const card = this.createContributorCard(contributor);
      grid.appendChild(card);
    });

    this.elements.contributorsList.appendChild(grid);

    // Add "Show All" button if there are more contributors
    if (hasMoreContributors) {
      const buttonContainer = document.createElement("div");
      buttonContainer.className = "show-all-container";

      const showAllButton = document.createElement("button");
      showAllButton.className = "show-all-button";
      showAllButton.textContent = `Show All ${contributors.length} Contributors`;
      showAllButton.setAttribute("aria-expanded", "false");

      showAllButton.addEventListener("click", () => {
        const isExpanded =
          showAllButton.getAttribute("aria-expanded") === "true";

        if (isExpanded) {
          // Collapse: show only initial contributors
          grid.textContent = "";
          initialContributors.forEach((contributor) => {
            const card = this.createContributorCard(contributor);
            grid.appendChild(card);
          });
          showAllButton.textContent = `Show All ${contributors.length} Contributors`;
          showAllButton.setAttribute("aria-expanded", "false");
        } else {
          // Expand: show all contributors
          grid.textContent = "";
          contributors.forEach((contributor) => {
            const card = this.createContributorCard(contributor);
            grid.appendChild(card);
          });
          showAllButton.textContent = "Show Less";
          showAllButton.setAttribute("aria-expanded", "true");
        }
      });

      buttonContainer.appendChild(showAllButton);
      this.elements.contributorsList.appendChild(buttonContainer);
    }
  }

  private createContributorCard(contributor: Contributor): HTMLDivElement {
    const card = document.createElement("div");
    card.className = "contributor-card";

    const avatar = document.createElement("img");
    avatar.src = contributor.avatar_url;
    avatar.alt = contributor.login;
    avatar.className = "contributor-avatar";

    const info = document.createElement("div");
    info.className = "contributor-info";

    const nameLink = document.createElement("a");
    nameLink.href = contributor.html_url;
    nameLink.target = "_blank";
    nameLink.className = "contributor-name";
    nameLink.textContent = contributor.login;

    const contributions = document.createElement("div");
    contributions.className = "contributor-contributions";
    const contributionText = pluralize(
      contributor.contributions,
      "contribution",
    );
    contributions.textContent = `${contributor.contributions} ${contributionText}`;

    info.appendChild(nameLink);
    info.appendChild(contributions);
    card.appendChild(avatar);
    card.appendChild(info);

    return card;
  }

  public displayFileStats(stats: FileTypeStats): void {
    const sortedStats = Object.entries(stats).sort(
      (a, b) =>
        b[1].additions + b[1].deletions - (a[1].additions + a[1].deletions),
    );

    this.elements.fileStatsContent.textContent = "";

    if (sortedStats.length === 0) {
      const message = document.createElement("p");
      message.textContent =
        "No file statistics available. This repository may not have any pull requests.";
      this.elements.fileStatsContent.appendChild(message);
      return;
    }

    const table = document.createElement("table");
    table.className = "file-stats-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const headers = [
      "File Type",
      "Files",
      "Lines Added",
      "Lines Deleted",
      "Total Changes",
    ];
    headers.forEach((headerText) => {
      const th = document.createElement("th");
      th.textContent = headerText;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    sortedStats.forEach(([extension, data]) => {
      const row = document.createElement("tr");

      const typeCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "extension-badge";
      badge.textContent = `.${extension}`;
      typeCell.appendChild(badge);
      row.appendChild(typeCell);

      const filesCell = document.createElement("td");
      filesCell.textContent = data.files.toString();
      row.appendChild(filesCell);

      const additionsCell = document.createElement("td");
      additionsCell.className = "stat-additions";
      additionsCell.textContent = `+${data.additions}`;
      row.appendChild(additionsCell);

      const deletionsCell = document.createElement("td");
      deletionsCell.className = "stat-deletions";
      deletionsCell.textContent = `-${data.deletions}`;
      row.appendChild(deletionsCell);

      const totalCell = document.createElement("td");
      totalCell.textContent = (data.additions + data.deletions).toString();
      row.appendChild(totalCell);

      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    this.elements.fileStatsContent.appendChild(table);
  }

  private createRateLimitItem(label: string, value: string): HTMLDivElement {
    const item = document.createElement("div");
    item.className = "rate-limit-item";
    const strong = document.createElement("strong");
    strong.textContent = label;
    const span = document.createElement("span");
    span.textContent = value;
    item.appendChild(strong);
    item.appendChild(span);
    return item;
  }

  private createDetailItem(label: string, value: string): HTMLDivElement {
    const item = document.createElement("div");
    item.className = "repo-detail-item";
    const strong = document.createElement("strong");
    strong.textContent = label;
    const span = document.createElement("span");
    span.textContent = value;
    item.appendChild(strong);
    item.appendChild(span);
    return item;
  }
}
