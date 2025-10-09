import type { RateLimit } from "../../services/api";
import { calculatePercentage, formatUnixTime } from "../../utils/formatters";

/**
 * Component for displaying GitHub API rate limit information
 * Follows component pattern with render() method
 */
export class RateLimitComponent {
  private container: HTMLElement;

  /**
   * Creates a new RateLimitComponent
   * @param containerId - ID of the container element
   */
  constructor(containerId: string) {
    this.container = document.getElementById(containerId) as HTMLElement;
  }

  /**
   * Renders the rate limit information
   * @param rateLimit - Rate limit data from GitHub API
   */
  public render(rateLimit: RateLimit): void {
    this.container.style.display = "block";

    const percentage = calculatePercentage(
      rateLimit.remaining,
      rateLimit.limit,
    );
    const resetTime = formatUnixTime(rateLimit.reset);

    this.container.innerHTML = "";

    const infoContainer = document.createElement("div");
    infoContainer.className = "rate-limit-info";

    infoContainer.appendChild(
      this.createRateLimitItem(
        "Remaining Requests:",
        `${rateLimit.remaining} / ${rateLimit.limit}`,
      ),
    );
    infoContainer.appendChild(
      this.createRateLimitItem("Usage:", `${percentage}% remaining`),
    );
    infoContainer.appendChild(
      this.createRateLimitItem("Resets at:", resetTime),
    );

    this.container.appendChild(infoContainer);
  }

  /**
   * Creates a single rate limit info item
   * @param label - Label text
   * @param value - Value text
   * @returns HTMLDivElement with rate limit item
   */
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
}
