export interface User {
  userId: number;
  email: string;
  rol: 'ADMIN' | 'CONTADOR' | 'USUARIO';
  token?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
  rol: string;
  userId: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nombre?: string;
  rol?: 'ADMIN' | 'CONTADOR' | 'USUARIO';
}

export interface AuthUserResponse {
  userId: number;
  email: string;
  rol: string;
}
