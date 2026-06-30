import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Factura, FacturaRequest, GenerarFacturaRequest } from '../models/factura.interface';
import { asArray } from '../utils/http.util';

@Injectable({ providedIn: 'root' })
export class FacturaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/facturas`;

  // ✅ getFacturas con clienteId opcional
  getFacturas(clienteId?: number): Observable<Factura[]> {
    const url = clienteId ? `${this.apiUrl}?clienteId=${clienteId}` : this.apiUrl;
    return this.http.get<unknown>(url).pipe(map((response) => asArray<Factura>(response)));
  }

  getFacturasPorCliente(clienteId: number): Observable<Factura[]> {
    return this.http.get<unknown>(`${this.apiUrl}?clienteId=${clienteId}`).pipe(map((response) => asArray<Factura>(response)));
  }

  getMisFacturas(): Observable<Factura[]> {
    return this.http.get<unknown>(`${environment.apiUrl}/api/portal/facturas`).pipe(
      map((response) => asArray<Factura>(response)),
      catchError(() =>
        this.http.get<unknown>(this.apiUrl).pipe(map((response) => asArray<Factura>(response))),
      ),
    );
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
