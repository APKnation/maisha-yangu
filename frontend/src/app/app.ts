import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);
  protected readonly user = this.auth.currentUser$;
  protected readonly links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/sessions', label: 'Sessions' },
    { path: '/bankroll', label: 'Bankroll' },
    { path: '/stats', label: 'Stats' },
    { path: '/daybook', label: 'Daybook' },
  ];

  logout() {
    this.auth.logout();
    this.menuOpen.set(false);
    this.router.navigateByUrl('/login');
  }
}
