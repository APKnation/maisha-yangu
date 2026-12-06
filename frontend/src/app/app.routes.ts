import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from './core/services/auth.service';

export const requireAuth: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'sessions',
    loadComponent: () =>
      import('./features/sessions/sessions.component').then(
        (m) => m.SessionsComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'bankroll',
    loadComponent: () =>
      import('./features/bankroll/bankroll.component').then(
        (m) => m.BankrollComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'stats',
    loadComponent: () =>
      import('./features/stats/stats.component').then((m) => m.StatsComponent),
    canActivate: [requireAuth],
  },
  {
    path: 'daybook',
    loadComponent: () =>
      import('./features/daybook/daybook.component').then(
        (m) => m.DaybookComponent
      ),
    canActivate: [requireAuth],
  },
  { path: '**', redirectTo: '/dashboard' },
];
