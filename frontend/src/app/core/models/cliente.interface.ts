export interface Cliente {
  id: number;
  ruc: string;
  razonSocial: string;
  nombreComercial?: string;
  email: string;
  telefono?: string;
  direccion?: string;
  direccionFiscal?: string;
  emailFactura?: string;
  nombre?: string;
  contadorId?: number;
  userId?: number;
  createdAt?: string;
  updatedAt?: string;
}
