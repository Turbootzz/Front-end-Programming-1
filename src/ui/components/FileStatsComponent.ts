import type { FileTypeStats } from "../../services/api";

/**
 * Component for displaying file type statistics
 * Follows component pattern with render() method
 */
export class FileStatsComponent {
  private container: HTMLElement;

  /**
   * Creates a new FileStatsComponent
   * @param containerId - ID of the container element
   */
  constructor(containerId: string) {
    this.container = document.getElementById(containerId) as HTMLElement;
  }

  /**
   * Renders the file type statistics table
   * @param stats - File type statistics from pull requests
   */
  public render(stats: FileTypeStats): void {
    const sortedStats = Object.entries(stats).sort(
      (a, b) =>
        b[1].additions + b[1].deletions - (a[1].additions + a[1].deletions),
    );

    this.container.innerHTML = "";

    if (sortedStats.length === 0) {
      const message = document.createElement("p");
      message.textContent =
        "No file statistics available. This repository may not have any pull requests.";
      this.container.appendChild(message);
      return;
    }

    const table = this.createTable(sortedStats);
    this.container.appendChild(table);
  }

  /**
   * Creates the file statistics table
   * @param sortedStats - Sorted array of file type statistics
   * @returns HTMLTableElement
   */
  private createTable(
    sortedStats: Array<
      [string, { files: number; additions: number; deletions: number }]
    >,
  ): HTMLTableElement {
    const table = document.createElement("table");
    table.className = "file-stats-table";

    table.appendChild(this.createTableHeader());
    table.appendChild(this.createTableBody(sortedStats));

    return table;
  }

  /**
   * Creates the table header
   * @returns HTMLTableSectionElement (thead)
   */
  private createTableHeader(): HTMLTableSectionElement {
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
    return thead;
  }

  /**
   * Creates the table body with data rows
   * @param sortedStats - Sorted statistics data
   * @returns HTMLTableSectionElement (tbody)
   */
  private createTableBody(
    sortedStats: Array<
      [string, { files: number; additions: number; deletions: number }]
    >,
  ): HTMLTableSectionElement {
    const tbody = document.createElement("tbody");

    sortedStats.forEach(([extension, data]) => {
      const row = document.createElement("tr");

      // File type with badge
      const typeCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "extension-badge";
      badge.textContent = `.${extension}`;
      typeCell.appendChild(badge);
      row.appendChild(typeCell);

      // Files count
      const filesCell = document.createElement("td");
      filesCell.textContent = data.files.toString();
      row.appendChild(filesCell);

      // Additions
      const additionsCell = document.createElement("td");
      additionsCell.className = "stat-additions";
      additionsCell.textContent = `+${data.additions}`;
      row.appendChild(additionsCell);

      // Deletions
      const deletionsCell = document.createElement("td");
      deletionsCell.className = "stat-deletions";
      deletionsCell.textContent = `-${data.deletions}`;
      row.appendChild(deletionsCell);

      // Total changes
      const totalCell = document.createElement("td");
      totalCell.textContent = (data.additions + data.deletions).toString();
      row.appendChild(totalCell);

      tbody.appendChild(row);
    });

    return tbody;
  }
}
