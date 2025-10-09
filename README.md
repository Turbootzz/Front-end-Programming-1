# GitHub Dashboard

A modern, responsive web application for visualizing GitHub repository statistics and metrics.

## 📋 Overview

This project is a GitHub repository dashboard that allows users to view detailed information about any public GitHub repository, including:

- Repository information (stars, forks, language, creation date)
- Contributor statistics with avatars and contribution counts
- File type statistics from pull requests
- GitHub API rate limit tracking
- Dark/Light theme toggle

Built as a school assignment for **Front-end Programming 1** course.

**Deployed on: ** https://github-dashboard.turboot.com/

## ✨ Features

- **Repository Analytics**: View comprehensive repository details and statistics
- **Contributors Visualization**: See all contributors with their contribution counts
- **File Type Analysis**: Analyze code changes by file type from pull requests
- **Theme Support**: Manual light/dark mode toggle with system preference detection
- **Responsive Design**: Mobile-first design that works on all screen sizes
- **Secure Token Storage**: Encrypted GitHub token storage in localStorage
- **API Rate Limiting**: Real-time GitHub API rate limit monitoring

## 🛠️ Technical Stack

- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Vanilla CSS** - No frameworks, pure CSS with modern features
- **GitHub REST API** - Data source for repository information

## 🏗️ Architecture

The project follows **MVC (Model-View-Controller)** architecture with clear separation of concerns:

```
src/
├── controllers/        # Application orchestration
│   └── DashboardController.ts
├── services/          # Business logic and API calls
│   ├── api.ts
│   ├── StorageManager.ts
│   └── ThemeManager.ts
├── ui/                # View layer - all DOM manipulation
│   ├── components/    # Reusable UI components
│   │   ├── RateLimitComponent.ts
│   │   ├── RepositoryInfoComponent.ts
│   │   ├── ContributorsComponent.ts
│   │   └── FileStatsComponent.ts
│   └── UIManager.ts
├── utils/             # Pure utility functions
│   ├── crypto.ts
│   └── formatters.ts
└── styles/            # CSS stylesheets
    ├── main.css
    ├── header.css
    └── footer.css
```

### Key Design Principles

- **Object-Oriented Programming**: All code organized in ES6 classes
- **Pure Functions**: Utility functions with no side effects
- **Component Pattern**: Each UI area has its own component with `render()` method
- **Promise-based**: Uses `.then()/.catch()` chains for async operations
- **No DOM in Services/Controllers**: Strict layer separation

## 📖 Usage

1. **Enter GitHub Token**:
   - Click on "Settings" or the token input field
   - Enter your [GitHub Personal Access Token](https://github.com/settings/tokens)
   - Click "Save Token"

2. **Load Repository**:
   - Enter a repository URL in one of these formats:
     - `https://github.com/owner/repo`
     - `github.com/owner/repo`
     - `owner/repo`
   - Click "Load Dashboard"

3. **View Statistics**:
   - Repository details (stars, forks, language)
   - Top contributors with avatars
   - File type changes from pull requests
   - API rate limit status

4. **Toggle Theme**:
   - Click the theme toggle button (🌙/☀️) in the header
   - Cycles through: Auto → Dark → Light

## 🎨 CSS Features

- **Mobile-First Responsive Design**
- **CSS Grid with grid-template-areas**
- **Container Queries** for component-level responsiveness
- **CSS Animations** (fadeIn, pulse, cardBounce)
- **Advanced Selectors** (`:is()`, `:where()`, `:nth-child()`, `:not()`)
- **Dark Mode Support** with system preference detection
- **CSS Custom Properties** (CSS variables) for theming

## 📊 Code Quality

- ✅ **ESLint**: Zero errors
- ✅ **Prettier**: Code formatted
- ✅ **TypeScript**: Strict type checking
- ✅ **JSDoc**: Comprehensive documentation
- ✅ **Pure Functions**: Utility functions with no side effects
- ✅ **Higher-Order Array Functions**: No `for` loops
- ✅ **Semantic HTML**: Accessible markup
- ✅ **ARIA Labels**: Screen reader support

## 🔒 Security

- GitHub tokens are encrypted using XOR encryption before storage
- Tokens are stored in localStorage (encrypted)
- No tokens are sent to any server except GitHub API
- All GitHub API calls use HTTPS

## 🚀 Getting Started

### Prerequisites

- Node.js (v22 or higher)
- npm or yarn
- GitHub Personal Access Token ([Create one here](https://github.com/settings/tokens))

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Turbootzz/fep1-eindopdracht-Turbootzz.git
cd fep1-eindopdracht-Turbootzz
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (optional - for custom encryption key):

```bash
VITE_ENCRYPTION_KEY=your-random-encryption-key
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

### Linting

Run ESLint:

```bash
npm run lint
```

## 🐳 Docker Deployment

The project includes Docker support for easy deployment:

### Using Docker Compose

```bash
docker-compose up -d
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Manual Docker Build

```bash
docker build -t github-dashboard .
docker run -p 3000:3000 github-dashboard
```

## 📝 License

This project is created for educational purposes as part of a school assignment.

## 👤 Author

**Thijs Herman**

## 🙏 Acknowledgments

- GitHub REST API for providing the data

---

**Note**: This project requires a valid GitHub Personal Access Token to function. Rate limits apply based on your GitHub account type.
