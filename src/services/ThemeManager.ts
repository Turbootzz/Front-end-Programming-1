export class ThemeManager {
  private readonly THEME_KEY = "theme";
  private currentTheme: "light" | "dark" | "auto";

  constructor() {
    this.currentTheme = this.loadTheme();
    this.applyTheme(this.currentTheme);
  }

  /**
   * Load saved theme from localStorage
   */
  private loadTheme(): "light" | "dark" | "auto" {
    const saved = localStorage.getItem(this.THEME_KEY);
    if (saved === "light" || saved === "dark" || saved === "auto") {
      return saved;
    }
    return "auto"; // Default to auto (system preference)
  }

  /**
   * Save theme to localStorage
   */
  private saveTheme(theme: "light" | "dark" | "auto"): void {
    localStorage.setItem(this.THEME_KEY, theme);
  }

  /**
   * Apply theme to document
   * Returns the theme that should be applied to allow UI layer to handle DOM
   */
  private applyTheme(theme: "light" | "dark" | "auto"): void {
    this.applyThemeToDOM(theme);
  }

  /**
   * Applies theme to DOM (should be called by UI layer in production)
   * @param theme - Theme to apply
   */
  public applyThemeToDOM(theme: "light" | "dark" | "auto"): void {
    const html = document.documentElement;

    if (theme === "auto") {
      html.removeAttribute("data-theme");
    } else {
      html.setAttribute("data-theme", theme);
    }
  }

  /**
   * Toggle between light and dark mode
   */
  public toggleTheme(): "light" | "dark" {
    // Cycle: auto → dark → light → dark → light...
    if (this.currentTheme === "auto") {
      // Check system preference
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      this.currentTheme = prefersDark ? "light" : "dark";
    } else {
      this.currentTheme = this.currentTheme === "light" ? "dark" : "light";
    }

    this.saveTheme(this.currentTheme);
    this.applyTheme(this.currentTheme);
    return this.currentTheme;
  }

  /**
   * Get current theme
   */
  public getCurrentTheme(): "light" | "dark" | "auto" {
    return this.currentTheme;
  }

  /**
   * Get effective theme (resolves 'auto' to actual theme)
   */
  public getEffectiveTheme(): "light" | "dark" {
    if (this.currentTheme === "auto") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return this.currentTheme;
  }
}
