import type { Repository } from "../../services/api";
import { formatDate, formatTime, formatNumber } from "../../utils/formatters";

/**
 * Component for displaying GitHub repository information
 * Follows component pattern with render() method
 */
export class RepositoryInfoComponent {
  private container: HTMLElement;

  /**
   * Creates a new RepositoryInfoComponent
   * @param containerId - ID of the container element
   */
  constructor(containerId: string) {
    this.container = document.getElementById(containerId) as HTMLElement;
  }

  /**
   * Renders the repository information
   * @param repo - Repository data from GitHub API
   */
  public render(repo: Repository): void {
    const createdDateStr = formatDate(repo.created_at);
    const createdTimeStr = formatTime(repo.created_at);
    const starsFormatted = formatNumber(repo.stargazers_count);
    const forksFormatted = formatNumber(repo.forks_count);

    this.container.innerHTML = "";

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

    // URL item with link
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

    this.container.appendChild(grid);
  }

  /**
   * Creates a detail item element
   * @param label - Label text
   * @param value - Value text
   * @returns HTMLDivElement with detail item
   */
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
