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
  {
    path: 'finance',
    loadComponent: () =>
      import('./features/finance/finance.component').then(
        (m) => m.FinanceComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'household',
    loadComponent: () =>
      import('./features/household/household.component').then(
        (m) => m.HouseholdComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'health',
    loadComponent: () =>
      import('./features/health/health.component').then(
        (m) => m.HealthComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'transport',
    loadComponent: () =>
      import('./features/transport/transport.component').then(
        (m) => m.TransportComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'business',
    loadComponent: () =>
      import('./features/business/business.component').then(
        (m) => m.BusinessComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'learning',
    loadComponent: () =>
      import('./features/learning/learning.component').then(
        (m) => m.LearningComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'social',
    loadComponent: () =>
      import('./features/social/social.component').then(
        (m) => m.SocialComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'assets',
    loadComponent: () =>
      import('./features/assets/assets.component').then(
        (m) => m.AssetsComponent
      ),
    canActivate: [requireAuth],
  },
  {
    path: 'time',
    loadComponent: () =>
      import('./features/time/time.component').then((m) => m.TimeComponent),
    canActivate: [requireAuth],
  },
  {
    path: 'goals',
    loadComponent: () =>
      import('./features/goals/goals.component').then((m) => m.GoalsComponent),
    canActivate: [requireAuth],
  },
  { path: '**', redirectTo: '/dashboard' },
];
