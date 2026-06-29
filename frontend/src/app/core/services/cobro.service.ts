import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cobro, RegistrarCobroRequest } from '../models/cobro.interface';

@Injectable({ providedIn: 'root' })
export class CobroService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cobros`;

  getCobros(): Observable<Cobro[]> {
    return this.http.get<Cobro[]>(this.apiUrl);
  }

  getCobrosPorFactura(facturaId: number): Observable<Cobro[]> {
    return this.http.get<Cobro[]>(`${this.apiUrl}?facturaId=${facturaId}`);
  }

  registrarCobro(request: RegistrarCobroRequest): Observable<Cobro> {
    return this.http.post<Cobro>(this.apiUrl, request);
  }

  getCobro(id: number): Observable<Cobro> {
    return this.http.get<Cobro>(`${this.apiUrl}/${id}`);
  }

  actualizarEstadoCobro(id: number, estado: string): Observable<Cobro> {
    return this.http.put<Cobro>(`${this.apiUrl}/${id}/estado`, { estado });
  }
}
