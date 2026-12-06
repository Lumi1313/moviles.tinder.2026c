// frontend/src/app/core/auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.token) { router.navigateByUrl('/login'); return false; }
  if (!auth.user()) await auth.loadMe();
  if (!auth.user()) { router.navigateByUrl('/login'); return false; }
  return true;
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.token) { router.navigateByUrl('/tabs/discover'); return false; }
  return true;
};