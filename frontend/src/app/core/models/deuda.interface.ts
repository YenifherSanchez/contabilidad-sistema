export interface Deuda {
  id: number;
  clienteId: number;
  facturaId: number;
  monto: number;
  estado: 'PENDIENTE' | 'PARCIALMENTE_PAGADA' | 'PAGADA';
  fechaCreacion: string;
  fechaVencimiento: string;
}

export interface DeudaRequest {
  facturaId: number;
  monto: number;
  fechaVencimiento: string;
}
