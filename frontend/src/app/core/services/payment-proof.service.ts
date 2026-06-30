import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { PaymentProof } from '../models/payment-proof.interface';
import { asArray } from '../utils/http.util';
import { ClienteService } from './cliente.service';

@Injectable({ providedIn: 'root' })
export class PaymentProofService {
  private readonly http = inject(HttpClient);
  private readonly clienteService = inject(ClienteService);
  private readonly apiUrl = `${environment.apiUrl}/api/proofs`;
  private readonly portalApiUrl = `${environment.apiUrl}/api/portal/comprobantes`;

  getProofs(): Observable<PaymentProof[]> {
    return this.http.get<unknown>(this.apiUrl).pipe(map((r) => asArray<PaymentProof>(r)));
  }

  getComprobantesPendientes(): Observable<PaymentProof[]> {
    return this.http
      .get<unknown>(`${this.apiUrl}/pendientes`)
      .pipe(map((r) => asArray<PaymentProof>(r)));
  }

  getComprobantesPorCliente(clienteId: number): Observable<PaymentProof[]> {
    return this.http
      .get<unknown>(`${this.apiUrl}/cliente/${clienteId}`)
      .pipe(map((r) => asArray<PaymentProof>(r)));
  }

  getProof(id: number): Observable<PaymentProof> {
    return this.http.get<PaymentProof>(`${this.apiUrl}/${id}`);
  }

  descargarComprobante(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/descargar/${id}`, { responseType: 'blob' });
  }

  uploadProofPortal(formData: FormData): Observable<unknown> {
    return this.uploadProofDirect(formData).pipe(
      catchError(() => this.http.post(this.portalApiUrl, formData)),
    );
  }

  private uploadProofDirect(formData: FormData): Observable<unknown> {
    const archivo = formData.get('archivo');
    const facturaId = formData.get('facturaId');
    const metodoPago = formData.get('metodoPago') ?? 'TRANSFERENCIA';
    if (!archivo || !facturaId) {
      throw new Error('Datos incompletos para subir comprobante');
    }
    const file = archivo as File;
    return this.clienteService.getMyProfile().pipe(
      switchMap((cliente) => {
        const fd = new FormData();
        fd.append('archivo', file, file.name || 'comprobante.pdf');
        fd.append('facturaId', String(facturaId));
        fd.append('clienteId', String(cliente.id));
        fd.append('metodoPago', String(metodoPago));
        return this.http.post(this.apiUrl, fd);
      }),
      catchError((err) => {
        if (err.status === 404) {
          return throwError(() => ({
            status: 404,
            error: 'No tienes un perfil de cliente vinculado. Pide al admin que cree tu cliente con tu email.',
          }));
        }
        return throwError(() => err);
      }),
    );
  }

  aprobarComprobante(id: number): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}/aprobar`, {});
  }

  rechazarComprobante(id: number, observaciones?: string): Observable<unknown> {
    const comentario = (observaciones ?? '').trim() || 'Rechazado por el contador';
    return this.http.put(`${this.apiUrl}/${id}/rechazar`, { comentario });
  }
}
