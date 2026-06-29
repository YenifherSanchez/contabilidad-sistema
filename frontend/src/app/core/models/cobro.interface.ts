export interface Cobro {
  id: number;
  facturaId: number;
  facturaNumero?: string;
  clienteId: number;
  clienteNombre?: string;
  monto: number;
  fechaCobro: string;
  metodoPago: 'EFECTIVO' | 'TRANSFERENCIA' | 'TARJETA' | 'CHEQUE' | 'OTRO';
  referencia?: string;
  estado: 'PENDIENTE' | 'COMPLETADO' | 'RECHAZADO';
  createdAt?: string;
}

export interface RegistrarCobroRequest {
  facturaId: number;
  monto: number;
  fechaCobro: string;
  metodoPago: string;
  referencia?: string;
}
