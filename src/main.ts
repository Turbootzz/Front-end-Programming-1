import './styles/main.css';
import './styles/header.css';
import './styles/footer.css';
import { githubAPI } from './services/api';
import type { FileTypeStats, RateLimit, Repository, Contributor } from './services/api';

// DOM Elements
const githubTokenInput = document.getElementById('github-token') as HTMLInputElement;
const saveTokenBtn = document.getElementById('save-token') as HTMLButtonElement;
const repoUrlInput = document.getElementById('repo-url') as HTMLInputElement;
const loadDashboardBtn = document.getElementById('load-dashboard') as HTMLButtonElement;
const rateLimitSection = document.getElementById('rate-limit-section') as HTMLElement;
const rateLimitInfo = document.getElementById('rate-limit-info') as HTMLElement;
const dashboardSection = document.getElementById('dashboard-section') as HTMLElement;
const loadingDiv = document.getElementById('loading') as HTMLElement;
const repoDetails = document.getElementById('repo-details') as HTMLElement;
const contributorsList = document.getElementById('contributors-list') as HTMLElement;
const fileStatsContent = document.getElementById('file-stats-content') as HTMLElement;
const errorMessage = document.getElementById('error-message') as HTMLElement;

// Load saved token on page load
window.addEventListener('DOMContentLoaded', () => {
  const savedToken = githubAPI.getToken();
  if (savedToken) {
    githubTokenInput.value = savedToken;
  }
});

// Save token
saveTokenBtn.addEventListener('click', () => {
  const token = githubTokenInput.value.trim();
  if (token) {
    githubAPI.setToken(token);
    showSuccess('Token saved successfully!');
  } else {
    showError('Please enter a valid token');
  }
});

// Load dashboard
loadDashboardBtn.addEventListener('click', async () => {
  const repoUrl = repoUrlInput.value.trim();

  if (!repoUrl) {
    showError('Please enter a repository URL');
    return;
  }

  const parsed = githubAPI.parseRepoUrl(repoUrl);
  if (!parsed) {
    showError('Invalid repository URL. Use format: https://github.com/owner/repo or owner/repo');
    return;
  }

  await loadDashboard(parsed.owner, parsed.repo);
});

async function loadDashboard(owner: string, repo: string) {
  hideError();
  showLoading();
  dashboardSection.style.display = 'block';

  try {
    // Fetch rate limit first
    const rateLimit = await githubAPI.getRateLimit();
    displayRateLimit(rateLimit);

    // Fetch repository info
    const repository = await githubAPI.getRepository(owner, repo);
    displayRepositoryInfo(repository);

    // Fetch contributors
    const contributors = await githubAPI.getContributors(owner, repo);
    displayContributors(contributors);

    // Fetch file type stats
    const fileStats = await githubAPI.getFileTypeStats(owner, repo);
    displayFileStats(fileStats);

    hideLoading();
  } catch (error) {
    hideLoading();
    showError(error instanceof Error ? error.message : 'An error occurred while loading the dashboard');
    console.error('Dashboard error:', error);
  }
}

function displayRateLimit(rateLimit: RateLimit): void {
  rateLimitSection.style.display = 'block';

  const resetDate = new Date(rateLimit.reset * 1000);
  const percentage = (rateLimit.remaining / rateLimit.limit) * 100;

  // Clear previous content
  rateLimitInfo.textContent = '';

  const infoContainer = document.createElement('div');
  infoContainer.className = 'rate-limit-info';

  // Remaining requests
  const remainingItem = document.createElement('div');
  remainingItem.className = 'rate-limit-item';
  const remainingStrong = document.createElement('strong');
  remainingStrong.textContent = 'Remaining Requests:';
  const remainingSpan = document.createElement('span');
  remainingSpan.textContent = `${rateLimit.remaining} / ${rateLimit.limit}`;
  remainingItem.appendChild(remainingStrong);
  remainingItem.appendChild(remainingSpan);

  // Usage percentage
  const usageItem = document.createElement('div');
  usageItem.className = 'rate-limit-item';
  const usageStrong = document.createElement('strong');
  usageStrong.textContent = 'Usage:';
  const usageSpan = document.createElement('span');
  usageSpan.textContent = `${percentage.toFixed(1)}% remaining`;
  usageItem.appendChild(usageStrong);
  usageItem.appendChild(usageSpan);

  // Reset time
  const resetItem = document.createElement('div');
  resetItem.className = 'rate-limit-item';
  const resetStrong = document.createElement('strong');
  resetStrong.textContent = 'Resets at:';
  const resetSpan = document.createElement('span');
  resetSpan.textContent = resetDate.toLocaleTimeString();
  resetItem.appendChild(resetStrong);
  resetItem.appendChild(resetSpan);

  infoContainer.appendChild(remainingItem);
  infoContainer.appendChild(usageItem);
  infoContainer.appendChild(resetItem);

  rateLimitInfo.appendChild(infoContainer);
}

function displayRepositoryInfo(repo: Repository): void {
  const createdDate = new Date(repo.created_at);

  // Clear previous content
  repoDetails.textContent = '';

  const grid = document.createElement('div');
  grid.className = 'repo-details-grid';

  // Helper function to create detail items
  const createDetailItem = (label: string, value: string): HTMLDivElement => {
    const item = document.createElement('div');
    item.className = 'repo-detail-item';
    const strong = document.createElement('strong');
    strong.textContent = label;
    const span = document.createElement('span');
    span.textContent = value;
    item.appendChild(strong);
    item.appendChild(span);
    return item;
  };

  // Repository Name
  grid.appendChild(createDetailItem('Repository Name', repo.full_name));

  // Created At
  grid.appendChild(createDetailItem('Created At', `${createdDate.toLocaleDateString()} at ${createdDate.toLocaleTimeString()}`));

  // Description
  grid.appendChild(createDetailItem('Description', repo.description || 'No description available'));

  // Primary Language
  grid.appendChild(createDetailItem('Primary Language', repo.language || 'Not specified'));

  // Stars
  grid.appendChild(createDetailItem('Stars', repo.stargazers_count.toString()));

  // Forks
  grid.appendChild(createDetailItem('Forks', repo.forks_count.toString()));

  // URL (with link)
  const urlItem = document.createElement('div');
  urlItem.className = 'repo-detail-item';
  const urlStrong = document.createElement('strong');
  urlStrong.textContent = 'URL';
  const urlSpan = document.createElement('span');
  const urlLink = document.createElement('a');
  urlLink.href = repo.html_url;
  urlLink.target = '_blank';
  urlLink.style.color = 'var(--secondary-color)';
  urlLink.textContent = repo.html_url;
  urlSpan.appendChild(urlLink);
  urlItem.appendChild(urlStrong);
  urlItem.appendChild(urlSpan);
  grid.appendChild(urlItem);

  repoDetails.appendChild(grid);
}

function displayContributors(contributors: Contributor[]): void {
  // Clear previous content
  contributorsList.textContent = '';

  if (contributors.length === 0) {
    const message = document.createElement('p');
    message.textContent = 'No contributors found.';
    contributorsList.appendChild(message);
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'contributors-grid';

  contributors.forEach(contributor => {
    const card = document.createElement('div');
    card.className = 'contributor-card';

    // Avatar
    const avatar = document.createElement('img');
    avatar.src = contributor.avatar_url;
    avatar.alt = contributor.login;
    avatar.className = 'contributor-avatar';

    // Info container
    const info = document.createElement('div');
    info.className = 'contributor-info';

    // Name link
    const nameLink = document.createElement('a');
    nameLink.href = contributor.html_url;
    nameLink.target = '_blank';
    nameLink.className = 'contributor-name';
    nameLink.textContent = contributor.login;

    // Contributions count
    const contributions = document.createElement('div');
    contributions.className = 'contributor-contributions';
    const contributionText = contributor.contributions === 1 ? 'contribution' : 'contributions';
    contributions.textContent = `${contributor.contributions} ${contributionText}`;

    info.appendChild(nameLink);
    info.appendChild(contributions);
    card.appendChild(avatar);
    card.appendChild(info);
    grid.appendChild(card);
  });

  contributorsList.appendChild(grid);
}

function displayFileStats(stats: FileTypeStats): void {
  const sortedStats = Object.entries(stats).sort((a, b) =>
    (b[1].additions + b[1].deletions) - (a[1].additions + a[1].deletions)
  );

  // Clear previous content
  fileStatsContent.textContent = '';

  if (sortedStats.length === 0) {
    const message = document.createElement('p');
    message.textContent = 'No file statistics available. This repository may not have any pull requests.';
    fileStatsContent.appendChild(message);
    return;
  }

  const table = document.createElement('table');
  table.className = 'file-stats-table';

  // Create table header
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');

  const headers = ['File Type', 'Files', 'Lines Added', 'Lines Deleted', 'Total Changes'];
  headers.forEach(headerText => {
    const th = document.createElement('th');
    th.textContent = headerText;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Create table body
  const tbody = document.createElement('tbody');

  sortedStats.forEach(([extension, data]) => {
    const row = document.createElement('tr');

    // File type column
    const typeCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'extension-badge';
    badge.textContent = `.${extension}`;
    typeCell.appendChild(badge);
    row.appendChild(typeCell);

    // Files count column
    const filesCell = document.createElement('td');
    filesCell.textContent = data.files.toString();
    row.appendChild(filesCell);

    // Additions column
    const additionsCell = document.createElement('td');
    additionsCell.className = 'stat-additions';
    additionsCell.textContent = `+${data.additions}`;
    row.appendChild(additionsCell);

    // Deletions column
    const deletionsCell = document.createElement('td');
    deletionsCell.className = 'stat-deletions';
    deletionsCell.textContent = `-${data.deletions}`;
    row.appendChild(deletionsCell);

    // Total column
    const totalCell = document.createElement('td');
    totalCell.textContent = (data.additions + data.deletions).toString();
    row.appendChild(totalCell);

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  fileStatsContent.appendChild(table);
}

function showLoading(): void {
  loadingDiv.style.display = 'block';
}

function hideLoading(): void {
  loadingDiv.style.display = 'none';
}

function showError(message: string): void {
  errorMessage.textContent = message;
  errorMessage.style.display = 'block';
}

function hideError(): void {
  errorMessage.style.display = 'none';
}

function showSuccess(message: string): void {
  // Create temporary success message
  const successDiv = document.createElement('div');
  successDiv.className = 'success';
  successDiv.textContent = message;

  const configSection = document.querySelector('.config-section');
  configSection?.insertBefore(successDiv, configSection.firstChild);

  setTimeout(() => {
    successDiv.remove();
  }, 3000);
}
