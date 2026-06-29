export interface Pago {
  id: number;
  deudaId: number;
  monto: number;
  metodoPago: 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA';
  fechaPago: string;
  estado: 'REGISTRADO' | 'CONFIRMADO' | 'CANCELADO';
}

export interface PagoRequest {
  deudaId: number;
  monto: number;
  metodoPago: string;
}

export interface CobroResponse {
  id: number;
  facturaId: number;
  monto: number;
  metodoPago: string;
  fechaCobro: string;
  estado: string;
}
