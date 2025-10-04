const GITHUB_API_BASE = 'https://api.github.com';

export interface RateLimit {
  limit: number;
  remaining: number;
  reset: number;
}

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

export interface Contributor {
  login: string;
  avatar_url: string;
  contributions: number;
  html_url: string;
}

export interface PullRequest {
  number: number;
  title: string;
  state: string;
}

export interface PullRequestFile {
  filename: string;
  additions: number;
  deletions: number;
}

export interface FileTypeStats {
  [extension: string]: {
    files: number;
    additions: number;
    deletions: number;
  };
}

/**
 * GitHubAPI - Service class for interacting with GitHub API
 */
class GitHubAPI {
  private token: string | null = null;

  /**
   * Set the GitHub API token
   */
  public setToken(token: string): void {
    this.token = token;
  }

  /**
   * Get the current GitHub API token
   */
  public getToken(): string | null {
    return this.token;
  }

  /**
   * Make an authenticated fetch request to GitHub API
   */
  private async fetch(url: string): Promise<Response> {
    const headers: HeadersInit = {
      'Accept': 'application/vnd.github+json',
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response;
  }

  /**
   * Get GitHub API rate limit information
   */
  public async getRateLimit(): Promise<RateLimit> {
    const response = await this.fetch(`${GITHUB_API_BASE}/rate_limit`);
    const data = await response.json();
    return data.rate;
  }

  /**
   * Get repository information
   */
  public async getRepository(owner: string, repo: string): Promise<Repository> {
    const response = await this.fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`);
    return await response.json();
  }

  /**
   * Get repository contributors
   */
  public async getContributors(owner: string, repo: string): Promise<Contributor[]> {
    const response = await this.fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/contributors`);
    return await response.json();
  }

  /**
   * Get pull requests for a repository
   */
  public async getPullRequests(owner: string, repo: string, state: string = 'all'): Promise<PullRequest[]> {
    const response = await this.fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls?state=${state}&per_page=100`);
    return await response.json();
  }

  /**
   * Get files for a specific pull request
   */
  public async getPullRequestFiles(owner: string, repo: string, prNumber: number): Promise<PullRequestFile[]> {
    const response = await this.fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls/${prNumber}/files`);
    return await response.json();
  }

  /**
   * Get file type statistics from pull requests
   */
  public async getFileTypeStats(owner: string, repo: string): Promise<FileTypeStats> {
    // Get all pull requests
    const pullRequests = await this.getPullRequests(owner, repo);

    const stats: FileTypeStats = {};

    // Process first 20 PRs to avoid rate limiting
    const prsToProcess = pullRequests.slice(0, 20);

    for (const pr of prsToProcess) {
      try {
        const files = await this.getPullRequestFiles(owner, repo, pr.number);

        files.forEach(file => {
          const extension = this.getFileExtension(file.filename);

          if (!stats[extension]) {
            stats[extension] = {
              files: 0,
              additions: 0,
              deletions: 0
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
   * Extract file extension from filename
   */
  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    if (parts.length === 1) return 'no extension';
    return parts[parts.length - 1];
  }

  /**
   * Parse a GitHub repository URL into owner and repo
   */
  public parseRepoUrl(url: string): { owner: string; repo: string } | null {
    // Support formats:
    // https://github.com/owner/repo
    // github.com/owner/repo
    // owner/repo
    const patterns = [
      /github\.com\/([^/]+)\/([^/]+)/,
      /^([^/]+)\/([^/]+)$/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          owner: match[1],
          repo: match[2].replace(/\.git$/, '')
        };
      }
    }

    return null;
  }
}

export const githubAPI = new GitHubAPI();
