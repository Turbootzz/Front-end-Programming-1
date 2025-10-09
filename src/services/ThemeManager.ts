/**
 * Manages application theme (light/dark/auto mode)
 * Handles theme persistence and system preference detection
 */
export class ThemeManager {
  private readonly THEME_KEY = "theme";
  private currentTheme: "light" | "dark" | "auto";

  /**
   * Creates a new ThemeManager instance
   * Loads saved theme from localStorage and applies it
   */
  constructor() {
    this.currentTheme = this.loadTheme();
    this.applyTheme(this.currentTheme);
  }

  /**
   * Loads saved theme preference from localStorage
   * @returns Saved theme or "auto" as default
   */
  private loadTheme(): "light" | "dark" | "auto" {
    const saved = localStorage.getItem(this.THEME_KEY);
    if (saved === "light" || saved === "dark" || saved === "auto") {
      return saved;
    }
    return "auto";
  }

  /**
   * Saves theme preference to localStorage
   * @param theme - Theme to save
   */
  private saveTheme(theme: "light" | "dark" | "auto"): void {
    localStorage.setItem(this.THEME_KEY, theme);
  }

  /**
   * Applies theme by delegating to DOM manipulation method
   * @param theme - Theme to apply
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
   * Toggles between light and dark themes
   * If currently "auto", switches based on system preference
   * @returns The new theme ("light" or "dark")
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
   * Gets the current theme setting
   * @returns Current theme ("light", "dark", or "auto")
   */
  public getCurrentTheme(): "light" | "dark" | "auto" {
    return this.currentTheme;
  }

  /**
   * Gets the effective theme with "auto" resolved to actual theme
   * Checks system preference if theme is set to "auto"
   * @returns Effective theme ("light" or "dark")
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
