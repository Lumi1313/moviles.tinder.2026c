// frontend/src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'tabs/discover', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage), canActivate: [guestGuard] },
  { path: 'register', loadComponent: () => import('./pages/register.page').then((m) => m.RegisterPage), canActivate: [guestGuard] },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: '', redirectTo: 'discover', pathMatch: 'full' },
      { path: 'discover', loadComponent: () => import('./pages/discover.page').then((m) => m.DiscoverPage) },
      { path: 'matches', loadComponent: () => import('./pages/matches.page').then((m) => m.MatchesPage) },
      { path: 'chat/:id', loadComponent: () => import('./pages/chat.page').then((m) => m.ChatPage) },
      { path: 'profile', loadComponent: () => import('./pages/profile.page').then((m) => m.ProfilePage) },
    ],
  },
  { path: '**', redirectTo: 'tabs/discover' },
];