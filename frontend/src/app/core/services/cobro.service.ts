import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Cobro, RegistrarCobroRequest } from '../models/cobro.interface';
import { asArray } from '../utils/http.util';

@Injectable({ providedIn: 'root' })
export class CobroService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/cobros`;

  getCobros(): Observable<Cobro[]> {
    return this.http.get<unknown>(this.apiUrl).pipe(map((response) => asArray<Cobro>(response)));
  }

  getCobrosPorFactura(facturaId: number): Observable<Cobro[]> {
    return this.http
      .get<unknown>(`${this.apiUrl}?facturaId=${facturaId}`)
      .pipe(map((response) => asArray<Cobro>(response)));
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
