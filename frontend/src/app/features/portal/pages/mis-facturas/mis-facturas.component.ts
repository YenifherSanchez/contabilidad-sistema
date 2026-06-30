import { Component, inject, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { FacturaService } from '../../../../core/services/factura.service';
import { ClienteService } from '../../../../core/services/cliente.service';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { Factura } from '../../../../core/models/factura.interface';
import { PaymentProof } from '../../../../core/models/payment-proof.interface';
import { NotifyService } from '../../../../shared/services/notify.service';
import { apiErrorMessage } from '../../../../core/utils/http.util';

interface FacturaRow extends Factura {
  comprobanteEstado?: string;
  comprobanteComentario?: string;
}

@Component({
  selector: 'app-mis-facturas',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTooltipModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <header class="page-header">
        <h1>Mis facturas</h1>
        <p>Consulta tus facturas y sube comprobantes de pago</p>
      </header>

      <mat-card>
        <mat-card-content>
          <div class="toolbar">
            <mat-form-field appearance="outline" class="search">
              <mat-label>Buscar</mat-label>
              <mat-icon matPrefix>search</mat-icon>
              <input matInput (keyup)="applyFilter($event)" placeholder="Nº factura..." />
            </mat-form-field>
            <mat-form-field appearance="outline" class="filter">
              <mat-label>Estado</mat-label>
              <mat-select [(value)]="filtroEstado" (selectionChange)="filtrarPorEstado()">
                <mat-option value="">Todos</mat-option>
                <mat-option value="PENDIENTE">Pendiente</mat-option>
                <mat-option value="PAGADA">Pagada</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div *ngIf="loading" class="loading">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="dataSource" class="mat-elevation-z1">
              <ng-container matColumnDef="numeroFactura">
                <th mat-header-cell *matHeaderCellDef>Nº Factura</th>
                <td mat-cell *matCellDef="let f">{{ f.numeroFactura }}</td>
              </ng-container>
              <ng-container matColumnDef="fechaEmision">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let f">{{ f.fechaEmision | date: 'dd/MM/yyyy' }}</td>
              </ng-container>
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>Total</th>
                <td mat-cell *matCellDef="let f">S/ {{ f.total | number: '1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let f">
                  <span class="badge" [class]="(f.estado || 'pendiente').toLowerCase()">{{ f.estado }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="comprobante">
                <th mat-header-cell *matHeaderCellDef>Comprobante</th>
                <td mat-cell *matCellDef="let f">
                  <span *ngIf="f.comprobanteEstado" class="badge comp" [class]="f.comprobanteEstado.toLowerCase()">
                    {{ f.comprobanteEstado }}
                  </span>
                  <span *ngIf="!f.comprobanteEstado" class="muted">Sin enviar</span>
                  <small *ngIf="f.comprobanteComentario" class="comment">{{ f.comprobanteComentario }}</small>
                </td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let f">
                  <button mat-icon-button color="primary" (click)="descargarFactura(f.id)" matTooltip="Descargar PDF">
                    <mat-icon>download</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    color="accent"
                    (click)="irSubirComprobante(f)"
                    [disabled]="f.estado === 'PAGADA'"
                    matTooltip="Subir comprobante"
                  >
                    <mat-icon>attach_file</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>
            <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons></mat-paginator>
            <div *ngIf="dataSource.data.length === 0" class="empty">
              No tienes facturas. Pide a tu contador que genere una desde el panel admin.
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .page {
        padding: 24px;
        max-width: 1200px;
        margin: 0 auto;
      }
      .page-header h1 {
        margin: 0 0 6px;
      }
      .page-header p {
        margin: 0 0 16px;
        color: #64748b;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 12px;
      }
      .search {
        flex: 1;
        min-width: 220px;
      }
      .filter {
        width: 160px;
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
        font-size: 0.72rem;
        font-weight: 700;
      }
      .badge.pendiente {
        background: #fef3c7;
        color: #92400e;
      }
      .badge.pagada {
        background: #dcfce7;
        color: #166534;
      }
      .badge.comp.pendiente {
        background: #dbeafe;
        color: #1e40af;
      }
      .badge.comp.aprobado {
        background: #dcfce7;
        color: #166534;
      }
      .badge.comp.rechazado {
        background: #fee2e2;
        color: #991b1b;
      }
      .muted {
        color: #94a3b8;
        font-size: 0.85rem;
      }
      .comment {
        display: block;
        color: #64748b;
        font-size: 0.78rem;
        margin-top: 4px;
      }
      .empty {
        text-align: center;
        padding: 32px;
        color: #64748b;
      }
    `,
  ],
})
export class MisFacturasComponent implements OnInit, AfterViewInit {
  private facturaService = inject(FacturaService);
  private clienteService = inject(ClienteService);
  private proofService = inject(PaymentProofService);
  private notify = inject(NotifyService);
  private router = inject(Router);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<FacturaRow>([]);
  allRows: FacturaRow[] = [];
  loading = true;
  filtroEstado = '';
  columnas = ['numeroFactura', 'fechaEmision', 'total', 'estado', 'comprobante', 'acciones'];

  ngOnInit(): void {
    this.cargarFacturas();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarFacturas(): void {
    this.loading = true;
    this.clienteService
      .getMyProfile()
      .pipe(
        switchMap((cliente) =>
          forkJoin({
            facturas: this.facturaService.getMisFacturas(),
            proofs: this.proofService.getComprobantesPorCliente(cliente.id).pipe(catchError(() => of([]))),
          }),
        ),
        catchError(() =>
          this.facturaService.getMisFacturas().pipe(
            switchMap((facturas) => of({ facturas, proofs: [] as PaymentProof[] })),
            catchError((err) => {
              this.notify.error(apiErrorMessage(err, 'No se pudieron cargar tus facturas'));
              return of({ facturas: [], proofs: [] });
            }),
          ),
        ),
      )
      .subscribe({
        next: ({ facturas, proofs }) => {
          const proofByFactura = new Map<number, PaymentProof>();
          proofs.forEach((p) => {
            const prev = proofByFactura.get(p.facturaId);
            if (!prev || p.id > prev.id) proofByFactura.set(p.facturaId, p);
          });
          this.allRows = facturas.map((f) => {
            const proof = proofByFactura.get(f.id);
            return {
              ...f,
              comprobanteEstado: proof?.estado,
              comprobanteComentario: proof?.comentario || proof?.observaciones,
            };
          });
          this.dataSource.data = this.allRows;
          this.loading = false;
        },
      });
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  filtrarPorEstado(): void {
    this.dataSource.data = this.filtroEstado
      ? this.allRows.filter((f) => f.estado === this.filtroEstado)
      : [...this.allRows];
  }

  descargarFactura(id: number): void {
    this.facturaService.descargarFactura(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `factura_${id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => this.notify.error('Error al descargar factura'),
    });
  }

  irSubirComprobante(f: Factura): void {
    this.router.navigate(['/portal/subir-comprobante'], {
      queryParams: { facturaId: f.id, facturaNumero: f.numeroFactura, monto: f.total },
    });
  }
}
