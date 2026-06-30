import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isPublicAuth = req.url.includes('/auth/login') || req.url.includes('/auth/signup');

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401 && !isPublicAuth) {
        authService.logout();
        router.navigate(['/login']);
      }
      if (error.status === 403) {
        console.error('Acceso denegado', error);
      }
      return throwError(() => error);
    }),
  );
};
