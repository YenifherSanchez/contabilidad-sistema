import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { PaymentProof } from '../../../../core/models/payment-proof.interface';
import { NotifyService } from '../../../../shared/services/notify.service';
import { apiErrorMessage } from '../../../../core/utils/http.util';

@Component({
  selector: 'app-mis-comprobantes',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <header class="page-header">
        <h1>Mis comprobantes</h1>
        <p>Estado de los comprobantes enviados al contador</p>
      </header>

      <div *ngIf="loading" class="loading">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <mat-card *ngIf="!loading">
        <mat-card-content>
          <table mat-table [dataSource]="comprobantes" class="mat-elevation-z0">
            <ng-container matColumnDef="factura">
              <th mat-header-cell *matHeaderCellDef>Factura</th>
              <td mat-cell *matCellDef="let c">{{ facturaLabel(c.facturaId) }}</td>
            </ng-container>
            <ng-container matColumnDef="fechaSubida">
              <th mat-header-cell *matHeaderCellDef>Fecha</th>
              <td mat-cell *matCellDef="let c">{{ c.fechaSubida | date: 'dd/MM/yyyy HH:mm' }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let c">
                <span class="badge" [class]="c.estado.toLowerCase()">{{ c.estado }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="comentario">
              <th mat-header-cell *matHeaderCellDef>Respuesta del contador</th>
              <td mat-cell *matCellDef="let c">
                <span *ngIf="c.comentario">{{ c.comentario }}</span>
                <span *ngIf="!c.comentario && c.estado === 'PENDIENTE'" class="muted">En revisión...</span>
                <span *ngIf="!c.comentario && c.estado === 'APROBADO'" class="muted">Aprobado — se registró el cobro</span>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
          <div *ngIf="comprobantes.length === 0" class="empty">
            Aún no has subido comprobantes. Ve a <strong>Mis Facturas</strong> y adjunta uno.
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .page {
        padding: 24px;
        max-width: 1100px;
        margin: 0 auto;
      }
      .page-header h1 {
        margin: 0 0 6px;
      }
      .page-header p {
        margin: 0;
        color: #64748b;
      }
      .loading {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      table {
        width: 100%;
      }
      .badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
      }
      .badge.pendiente {
        background: #fef3c7;
        color: #92400e;
      }
      .badge.aprobado {
        background: #dcfce7;
        color: #166534;
      }
      .badge.rechazado {
        background: #fee2e2;
        color: #991b1b;
      }
      .muted {
        color: #94a3b8;
        font-size: 0.85rem;
      }
      .empty {
        text-align: center;
        padding: 32px;
        color: #64748b;
      }
    `,
  ],
})
export class MisComprobantesComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private proofService = inject(PaymentProofService);
  private facturaService = inject(FacturaService);
  private notify = inject(NotifyService);

  comprobantes: PaymentProof[] = [];
  facturasMap = new Map<number, string>();
  loading = true;
  columns = ['factura', 'fechaSubida', 'estado', 'comentario'];

  ngOnInit(): void {
    this.clienteService
      .getMyProfile()
      .pipe(
        switchMap((cliente) =>
          forkJoin({
            proofs: this.proofService.getComprobantesPorCliente(cliente.id),
            facturas: this.facturaService.getMisFacturas().pipe(catchError(() => of([]))),
          }),
        ),
        catchError((err) => {
          this.notify.error(apiErrorMessage(err, 'No se pudo cargar tus comprobantes'));
          return of({ proofs: [] as PaymentProof[], facturas: [] });
        }),
      )
      .subscribe(({ proofs, facturas }) => {
        facturas.forEach((f) => this.facturasMap.set(f.id, f.numeroFactura));
        this.comprobantes = proofs;
        this.loading = false;
      });
  }

  facturaLabel(facturaId: number): string {
    return this.facturasMap.get(facturaId) || `Factura #${facturaId}`;
  }
}
