import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { LanguageService } from './core/services/language.service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly theme = inject(ThemeService);
  protected readonly language = inject(LanguageService);
  protected readonly menuOpen = signal(false);
  protected readonly user = this.auth.currentUser$;
  protected readonly links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/sessions', label: 'Sessions' },
    { path: '/bankroll', label: 'Bankroll' },
    { path: '/stats', label: 'Stats' },
    { path: '/daybook', label: 'Daybook' },
    { path: '/finance', label: 'Finance' },
    { path: '/household', label: 'Food & Household' },
    { path: '/health', label: 'Health & Wellness' },
    { path: '/transport', label: 'Transport' },
    { path: '/business', label: 'Work & Business' },
    { path: '/learning', label: 'Learning' },
    { path: '/social', label: 'Social' },
    { path: '/assets', label: 'Assets' },
    { path: '/time', label: 'Time' },
    { path: '/goals', label: 'Goals' },
  ];

  logout() {
    this.auth.logout();
    this.menuOpen.set(false);
    this.router.navigateByUrl('/login');
  }

  toggleLanguage() {
    this.language.toggle();
  }
}
