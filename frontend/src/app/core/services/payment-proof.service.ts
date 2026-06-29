import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaymentProof } from '../models/payment-proof.interface';

@Injectable({ providedIn: 'root' })
export class PaymentProofService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/proofs`;

  // ✅ Obtener todos los comprobantes
  getProofs(): Observable<PaymentProof[]> {
    return this.http.get<PaymentProof[]>(this.apiUrl);
  }

  // ✅ Obtener comprobantes pendientes
  getComprobantesPendientes(): Observable<PaymentProof[]> {
    return this.http.get<PaymentProof[]>(`${this.apiUrl}/pendientes`);
  }

  // ✅ Obtener un comprobante por ID
  getProof(id: number): Observable<PaymentProof> {
    return this.http.get<PaymentProof>(`${this.apiUrl}/${id}`);
  }

  // ✅ Subir comprobante (para USUARIO)
  uploadProof(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  // ✅ Aprobar comprobante (para CONTADOR)
  aprobarComprobante(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/aprobar`, {});
  }

  // ✅ Rechazar comprobante (para CONTADOR)
  rechazarComprobante(id: number, observaciones?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/rechazar`, { observaciones });
  }

  // ✅ Obtener comprobantes por usuario
  getProofsByUser(userId: number): Observable<PaymentProof[]> {
    return this.http.get<PaymentProof[]>(`${this.apiUrl}?userId=${userId}`);
  }
}
