import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Cliente } from '../models/cliente.interface';
import { asArray } from '../utils/http.util';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/clientes`;
  private readonly portalUrl = `${environment.apiUrl}/api/portal`;

  getClientes(): Observable<Cliente[]> {
    return this.http.get<unknown>(`${this.apiUrl}?size=500`).pipe(map((response) => asArray<Cliente>(response)));
  }

  getCliente(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/${id}`);
  }

  createCliente(cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(this.apiUrl, cliente);
  }

  updateCliente(id: number, cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.apiUrl}/${id}`, cliente);
  }

  deleteCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getClienteByUserId(userId: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/usuario/${userId}`);
  }

  getMyProfile(): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/me`).pipe(
      catchError(() => this.http.get<Cliente>(`${this.portalUrl}/me`)),
    );
  }

  getClienteByRuc(ruc: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/ruc/${ruc}`);
  }
}