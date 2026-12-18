import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

const THEME_KEY = 'lifeledger_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly dark = signal(false);

  constructor() {
    if (!this.isBrowser) return;
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark =
      saved === 'dark' ||
      (!saved && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    this.setDark(Boolean(prefersDark));
  }

  toggle() {
    this.setDark(!this.dark());
  }

  setDark(isDark: boolean) {
    this.dark.set(isDark);
    if (!this.isBrowser) return;
    this.doc.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }
}
