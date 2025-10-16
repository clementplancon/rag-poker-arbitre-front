import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const AuthGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthed()) return true;
  await auth.loadMe(); // tente de valider le token existant
  if (auth.isAuthed()) return true;
  router.navigateByUrl('/login');
  return false;
};
