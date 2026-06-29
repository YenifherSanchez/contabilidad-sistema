import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export function roleGuard(allowedRoles: string[]): CanActivateFn {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // ✅ Verificación directa de localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log('✅ RoleGuard - Usuario desde localStorage:', user);

        if (allowedRoles.includes(user.rol)) {
          console.log('✅ RoleGuard - Rol válido, acceso permitido');
          return true;
        }
      } catch (e) {
        console.log('❌ RoleGuard - Error al parsear usuario');
      }
    }

    console.log('❌ RoleGuard - Rol inválido o sin usuario, redirigiendo a login');
    router.navigate(['/login']);
    return false;
  };
}
