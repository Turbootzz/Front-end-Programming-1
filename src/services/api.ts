const GITHUB_API_BASE = "https://api.github.com";

/**
 * GitHub API rate limit information
 */
export interface RateLimit {
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * GitHub repository information
 */
export interface Repository {
  name: string;
  full_name: string;
  description: string;
  created_at: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  forks_count: number;
}

/**
 * GitHub contributor information
 */
export interface Contributor {
  login: string;
  avatar_url: string;
  contributions: number;
  html_url: string;
}

/**
 * GitHub pull request information
 */
export interface PullRequest {
  number: number;
  title: string;
  state: string;
}

/**
 * GitHub pull request file changes
 */
export interface PullRequestFile {
  filename: string;
  additions: number;
  deletions: number;
}

/**
 * File type statistics aggregated from pull requests
 */
export interface FileTypeStats {
  [extension: string]: {
    files: number;
    additions: number;
    deletions: number;
  };
}

/**
 * Service class for interacting with the GitHub REST API
 * Handles authentication, rate limiting, and data fetching
 */
class GitHubAPI {
  private token: string | null = null;

  /**
   * Sets the GitHub personal access token for authenticated requests
   * @param token - GitHub personal access token
   */
  public setToken(token: string): void {
    this.token = token;
  }

  /**
   * Gets the currently stored GitHub API token
   * @returns The stored token or null if not set
   */
  public getToken(): string | null {
    return this.token;
  }

  /**
   * Makes an authenticated fetch request to the GitHub API
   * @param url - Full GitHub API endpoint URL
   * @returns Promise resolving to the fetch Response
   * @throws {Error} If the request fails or returns non-OK status
   */
  private async fetch(url: string): Promise<Response> {
    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
    };

    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Unknown error" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response;
  }

  /**
   * Fetches current GitHub API rate limit information
   * @returns Promise resolving to rate limit data
   */
  public async getRateLimit(): Promise<RateLimit> {
    const response = await this.fetch(`${GITHUB_API_BASE}/rate_limit`);
    const data = await response.json();
    return data.rate;
  }

  /**
   * Fetches repository information from GitHub
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @returns Promise resolving to repository data
   */
  public async getRepository(owner: string, repo: string): Promise<Repository> {
    const response = await this.fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}`,
    );
    return await response.json();
  }

  /**
   * Fetches list of contributors for a repository
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @returns Promise resolving to array of contributors
   */
  public async getContributors(
    owner: string,
    repo: string,
  ): Promise<Contributor[]> {
    const response = await this.fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contributors`,
    );
    return await response.json();
  }

  /**
   * Fetches pull requests for a repository
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @param state - Pull request state filter (default: "all")
   * @returns Promise resolving to array of pull requests
   */
  public async getPullRequests(
    owner: string,
    repo: string,
    state: string = "all",
  ): Promise<PullRequest[]> {
    const response = await this.fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls?state=${state}&per_page=100`,
    );
    return await response.json();
  }

  /**
   * Fetches files changed in a specific pull request
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @param prNumber - Pull request number
   * @returns Promise resolving to array of changed files
   */
  public async getPullRequestFiles(
    owner: string,
    repo: string,
    prNumber: number,
  ): Promise<PullRequestFile[]> {
    const response = await this.fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls/${prNumber}/files`,
    );
    return await response.json();
  }

  /**
   * Analyzes pull requests and aggregates file type statistics
   * Processes first 20 PRs to avoid rate limiting
   * @param owner - Repository owner username
   * @param repo - Repository name
   * @returns Promise resolving to file type statistics object
   */
  public async getFileTypeStats(
    owner: string,
    repo: string,
  ): Promise<FileTypeStats> {
    // Get all pull requests
    const pullRequests = await this.getPullRequests(owner, repo);

    const stats: FileTypeStats = {};

    // Process first 20 PRs to avoid rate limiting
    const prsToProcess = pullRequests.slice(0, 20);

    for (const pr of prsToProcess) {
      try {
        const files = await this.getPullRequestFiles(owner, repo, pr.number);

        files.forEach((file) => {
          const extension = this.getFileExtension(file.filename);

          if (!stats[extension]) {
            stats[extension] = {
              files: 0,
              additions: 0,
              deletions: 0,
            };
          }

          stats[extension].files += 1;
          stats[extension].additions += file.additions;
          stats[extension].deletions += file.deletions;
        });
      } catch (error) {
        console.error(`Error fetching files for PR #${pr.number}:`, error);
      }
    }

    return stats;
  }

  /**
   * Extracts file extension from a filename
   * @param filename - File name to parse
   * @returns File extension or "no extension" if none found
   */
  private getFileExtension(filename: string): string {
    const parts = filename.split(".");
    if (parts.length === 1) return "no extension";
    return parts[parts.length - 1];
  }

  /**
   * Parses a GitHub repository URL into owner and repo components
   * Supports multiple URL formats: full URL, github.com URL, or owner/repo
   * @param url - Repository URL or owner/repo string
   * @returns Object with owner and repo, or null if parsing fails
   */
  public parseRepoUrl(url: string): { owner: string; repo: string } | null {
    // Support formats:
    // https://github.com/owner/repo
    // github.com/owner/repo
    // owner/repo
    const patterns = [/github\.com\/([^/]+)\/([^/]+)/, /^([^/]+)\/([^/]+)$/];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          owner: match[1],
          repo: match[2].replace(/\.git$/, ""),
        };
      }
    }

    return null;
  }
}

export const githubAPI = new GitHubAPI();
