import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Cliente } from '../models/cliente.interface';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/clientes`;

  getClientes(): Observable<Cliente[]> {
    console.log('📡 ClienteService - URL:', this.apiUrl);
    console.log('📡 Token en localStorage:', localStorage.getItem('token'));
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => response.content ?? response) 
    );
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

  getClienteByRuc(ruc: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/ruc/${ruc}`);
  }
}