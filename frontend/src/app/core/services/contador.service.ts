import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Contador } from '../models/contador.interface';
import { asArray } from '../utils/http.util';

@Injectable({ providedIn: 'root' })
export class ContadorService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/contadores`;

  getContadores(): Observable<Contador[]> {
    return this.http.get<unknown>(this.apiUrl).pipe(map((response) => asArray<Contador>(response)));
  }

  getContador(id: number): Observable<Contador> {
    return this.http.get<Contador>(`${this.apiUrl}/${id}`);
  }

  createContador(contador: Partial<Contador>): Observable<Contador> {
    return this.http.post<Contador>(this.apiUrl, contador);
  }
}
