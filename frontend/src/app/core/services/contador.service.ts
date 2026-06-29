import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Contador } from '../models/contador.interface';

@Injectable({ providedIn: 'root' })
export class ContadorService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/contadores`;

  getContadores(): Observable<Contador[]> {
    return this.http.get<Contador[]>(this.apiUrl);
  }

  getContador(id: number): Observable<Contador> {
    return this.http.get<Contador>(`${this.apiUrl}/${id}`);
  }

  createContador(contador: Partial<Contador>): Observable<Contador> {
    return this.http.post<Contador>(this.apiUrl, contador);
  }
}
