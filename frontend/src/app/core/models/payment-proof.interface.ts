export interface PaymentProof {
  id: number;
  clienteId: number;
  facturaId: number;
  rutaArchivo: string;
  estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
  fechaSubida: string;
  observaciones?: string;
}

export interface PaymentProofRequest {
  facturaId: number;
  archivo: File;
}
