import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Factura, FacturaRequest, GenerarFacturaRequest } from '../models/factura.interface';

@Injectable({ providedIn: 'root' })
export class FacturaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/facturas`;

  // ✅ getFacturas con clienteId opcional
  getFacturas(clienteId?: number): Observable<Factura[]> {
    const url = clienteId ? `${this.apiUrl}?clienteId=${clienteId}` : this.apiUrl;
    console.log('📡 FacturaService - URL:', url);
    return this.http.get<Factura[]>(url);
  }

  getFacturasPorCliente(clienteId: number): Observable<Factura[]> {
    return this.http.get<Factura[]>(`${this.apiUrl}?clienteId=${clienteId}`);
  }

  getFactura(id: number): Observable<Factura> {
    return this.http.get<Factura>(`${this.apiUrl}/${id}`);
  }

  uploadFactura(formData: FormData): Observable<Factura> {
    return this.http.post<Factura>(this.apiUrl, formData);
  }

  generarFactura(request: GenerarFacturaRequest): Observable<Factura> {
    return this.http.post<Factura>(`${this.apiUrl}/generar`, request);
  }

  actualizarEstadoFactura(id: number, estado: string): Observable<Factura> {
    return this.http.put<Factura>(`${this.apiUrl}/${id}/estado`, { estado });
  }

  descargarFactura(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/descargar`, { responseType: 'blob' });
  }
}
