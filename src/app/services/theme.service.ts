import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme';
  private readonly themeSignal = signal<Theme>('light');
  
  // Public readonly signal
  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    // Load saved theme on initialization
    this.loadSavedTheme();
    
    // Apply theme changes automatically
    effect(() => {
      const currentTheme = this.themeSignal();
      this.applyTheme(currentTheme);
      this.saveTheme(currentTheme);
    });
  }

  /**
   * Toggle between light and dark mode
   */
  toggleTheme(): void {
    this.themeSignal.update(current => current === 'light' ? 'dark' : 'light');
  }

  /**
   * Set specific theme
   */
  setTheme(theme: Theme): void {
    this.themeSignal.set(theme);
  }

  /**
   * Load saved theme from localStorage
   */
  private loadSavedTheme(): void {
    const saved = localStorage.getItem(this.THEME_KEY) as Theme | null;
    if (saved && (saved === 'light' || saved === 'dark')) {
      this.themeSignal.set(saved);
    } else {
      // Check system preference
      const prefersDark = globalThis.matchMedia('(prefers-color-scheme: dark)').matches;
      this.themeSignal.set(prefersDark ? 'dark' : 'light');
    }
  }

  /**
   * Apply theme to document element
   */
  private applyTheme(theme: Theme): void {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  /**
   * Save theme preference
   */
  private saveTheme(theme: Theme): void {
    localStorage.setItem(this.THEME_KEY, theme);
  }
}