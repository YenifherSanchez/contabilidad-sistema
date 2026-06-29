import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  console.log('🔍 Interceptor ejecutado para:', req.url);

  // ✅ NO agregar token a la petición de login
  if (req.url.includes('/auth/login')) {
    console.log('📤 Login - Sin token');
    return next(req);
  }

  // ✅ Obtener token directamente de localStorage
  const token = authService.getToken();
  console.log('🔑 Token en interceptor:', token);

  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log('📤 Petición con token:', cloned.url);
    return next(cloned);
  }

  console.log('⚠️ Petición sin token:', req.url);
  return next(req);
};
