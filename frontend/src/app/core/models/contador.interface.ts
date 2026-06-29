export interface Contador {
  id: number;
  nombre: string;
  email: string;
  usuarioId: number;
  estado: 'ACTIVO' | 'INACTIVO';
  createdAt: string;
  updatedAt: string;
}
