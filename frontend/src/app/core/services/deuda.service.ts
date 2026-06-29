import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Deuda, DeudaRequest } from '../models/deuda.interface';

@Injectable({ providedIn: 'root' })
export class DeudaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/deudas`;

  getDeudas(): Observable<Deuda[]> {
    return this.http.get<Deuda[]>(this.apiUrl);
  }

  getDeuda(id: number): Observable<Deuda> {
    return this.http.get<Deuda>(`${this.apiUrl}/${id}`);
  }

  getDeugasByCliente(clienteId: number): Observable<Deuda[]> {
    return this.http.get<Deuda[]>(`${this.apiUrl}/cliente/${clienteId}`);
  }

  createDeuda(deuda: DeudaRequest): Observable<Deuda> {
    return this.http.post<Deuda>(this.apiUrl, deuda);
  }

  updateDeuda(id: number, deuda: Partial<Deuda>): Observable<Deuda> {
    return this.http.put<Deuda>(`${this.apiUrl}/${id}`, deuda);
  }

  deleteDeuda(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
