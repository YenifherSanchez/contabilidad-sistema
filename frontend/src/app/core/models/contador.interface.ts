export interface Contador {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  usuarioId?: number;
  userId?: number;
  estado?: 'ACTIVO' | 'INACTIVO';
  createdAt?: string;
  updatedAt?: string;
}
