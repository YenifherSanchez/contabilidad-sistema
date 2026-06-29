export interface Factura {
  id: number;
  numeroFactura: string;
  clienteId: number;
  clienteRazonSocial?: string;
  total: number;
  estado: 'PENDIENTE' | 'PAGADA' | 'ANULADA';
  fechaEmision: string;
  pdfUrl?: string;
  items?: FacturaItem[];
}

export interface FacturaRequest {
  clienteId: number;
  items: FacturaItem[];
}

export interface FacturaItem {
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal?: number;
}
export interface GenerarFacturaRequest {
  clienteId: number;
  items: FacturaItem[];
}
