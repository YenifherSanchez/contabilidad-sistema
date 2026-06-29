import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // ✅ Verificación directa de localStorage
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  if (token && user) {
    console.log('✅ AuthGuard - Token y usuario en localStorage, acceso permitido');
    return true;
  }

  console.log('❌ AuthGuard - No autenticado, redirigiendo a login');
  router.navigate(['/login']);
  return false;
};
