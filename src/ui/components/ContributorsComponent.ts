import type { Contributor } from "../../services/api";
import { pluralize } from "../../utils/formatters";

/**
 * Component for displaying repository contributors
 * Follows component pattern with render() method
 */
export class ContributorsComponent {
  private container: HTMLElement;
  private readonly INITIAL_DISPLAY_COUNT = 12;

  /**
   * Creates a new ContributorsComponent
   * @param containerId - ID of the container element
   */
  constructor(containerId: string) {
    this.container = document.getElementById(containerId) as HTMLElement;
  }

  /**
   * Renders the contributors list with show/hide functionality
   * @param contributors - Array of contributor data
   */
  public render(contributors: Contributor[]): void {
    this.container.innerHTML = "";

    if (contributors.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No contributors found.";
      this.container.appendChild(message);
      return;
    }

    const hasMoreContributors =
      contributors.length > this.INITIAL_DISPLAY_COUNT;

    const grid = document.createElement("div");
    grid.className = "contributors-grid";

    const initialContributors = hasMoreContributors
      ? contributors.slice(0, this.INITIAL_DISPLAY_COUNT)
      : contributors;

    initialContributors.forEach((contributor) => {
      grid.appendChild(this.createContributorCard(contributor));
    });

    this.container.appendChild(grid);

    if (hasMoreContributors) {
      this.addShowAllButton(grid, contributors, initialContributors);
    }
  }

  /**
   * Adds "Show All" toggle button for large contributor lists
   * @param grid - Contributors grid element
   * @param allContributors - All contributors
   * @param initialContributors - Initial subset of contributors
   */
  private addShowAllButton(
    grid: HTMLDivElement,
    allContributors: Contributor[],
    initialContributors: Contributor[],
  ): void {
    const buttonContainer = document.createElement("div");
    buttonContainer.className = "show-all-container";

    const showAllButton = document.createElement("button");
    showAllButton.className = "show-all-button";
    showAllButton.textContent = `Show All ${allContributors.length} Contributors`;
    showAllButton.setAttribute("aria-expanded", "false");

    showAllButton.addEventListener("click", () => {
      const isExpanded = showAllButton.getAttribute("aria-expanded") === "true";

      if (isExpanded) {
        // Collapse: show only initial contributors
        grid.innerHTML = "";
        initialContributors.forEach((contributor) => {
          grid.appendChild(this.createContributorCard(contributor));
        });
        showAllButton.textContent = `Show All ${allContributors.length} Contributors`;
        showAllButton.setAttribute("aria-expanded", "false");
      } else {
        // Expand: show all contributors
        grid.innerHTML = "";
        allContributors.forEach((contributor) => {
          grid.appendChild(this.createContributorCard(contributor));
        });
        showAllButton.textContent = "Show Less";
        showAllButton.setAttribute("aria-expanded", "true");
      }
    });

    buttonContainer.appendChild(showAllButton);
    this.container.appendChild(buttonContainer);
  }

  /**
   * Creates a contributor card element
   * @param contributor - Contributor data
   * @returns HTMLDivElement with contributor card
   */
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
}
