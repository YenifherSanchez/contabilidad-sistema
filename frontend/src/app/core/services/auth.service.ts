import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, User, RegisterRequest, AuthUserResponse } from '../models/user.interface';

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

  register(userData: RegisterRequest): Observable<AuthUserResponse> {
    return this.http.post<AuthUserResponse>(`${this.apiUrl}/signup`, {
      ...userData,
      rol: userData.rol || 'USUARIO',
    });
  }

  registerWithRole(userData: RegisterRequest): Observable<AuthUserResponse> {
    return this.http.post<AuthUserResponse>(`${this.apiUrl}/register`, userData).pipe(
      map((response) => ({
        userId: response.userId ?? (response as unknown as { id?: number }).id ?? 0,
        email: response.email,
        rol: response.rol,
      })),
    );
  }

  lookupUserByEmail(email: string): Observable<AuthUserResponse> {
    return this.http.get<AuthUserResponse>(`${this.apiUrl}/users/lookup`, { params: { email } }).pipe(
      map((response) => ({
        userId: response.userId ?? (response as unknown as { id?: number }).id ?? 0,
        email: response.email,
        rol: response.rol,
      })),
    );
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
