import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, User, RegisterRequest } from '../models/user.interface';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor() {
    this.loadStoredUser();
  }

  private loadStoredUser(): void {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      try {
        const parsedUser: User = JSON.parse(user);
        parsedUser.token = token;
        this.userSubject.next(parsedUser);
      } catch (e) {
        this.logout();
      }
    }
  }

  login(credentials: LoginRequest): Observable<any> {
    return this.http
      .post<any>(`${this.apiUrl}/login`, credentials)
      .pipe(tap((response) => this.handleAuthResponse(response)));
  }

  register(userData: RegisterRequest): Observable<string> {
    console.log('📤 Registrando usuario:', userData);
    // ✅ CORREGIDO: usar this.apiUrl directamente (ya incluye /auth)
    return this.http.post(`${this.apiUrl}/signup`, userData, {
      responseType: 'text',
    });
  }

  private handleAuthResponse(response: any): void {
    console.log('🔐 handleAuthResponse - Respuesta recibida:', response);

    if (!response || !response.token) {
      console.error('❌ No se recibió token en la respuesta');
      return;
    }

    try {
      const decoded: any = jwtDecode(response.token);
      console.log('🔐 Token decodificado:', decoded);

      const user: User = {
        userId: parseInt(decoded.sub),
        email: decoded.email,
        rol: decoded.rol as 'ADMIN' | 'CONTADOR' | 'USUARIO',
        token: response.token,
      };

      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(user));
      this.userSubject.next(user);
      console.log('✅ AuthService - Usuario guardado y emitido:', user);

      // ✅ Verificar que se guardó correctamente
      const savedToken = localStorage.getItem('token');
      console.log('🔍 Token en localStorage:', savedToken ? '✅ Guardado' : '❌ No guardado');
    } catch (error) {
      console.error('❌ Error al decodificar token:', error);
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this.userSubject.value;
  }
}
