import { Component, inject, OnInit, ChangeDetectorRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { forkJoin } from 'rxjs';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { PaymentProof } from '../../../../core/models/payment-proof.interface';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RejectProofDialogComponent } from '../../../../shared/components/reject-proof-dialog/reject-proof-dialog.component';
import { ProofPdfViewerDialogComponent } from '../../../../shared/components/proof-pdf-viewer-dialog/proof-pdf-viewer-dialog.component';
import { NotifyService } from '../../../../shared/services/notify.service';
import { apiErrorMessage } from '../../../../core/utils/http.util';

@Component({
  selector: 'app-revision-comprobantes',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <header class="page-header">
        <h1>Revisión de comprobantes</h1>
        <p>Aprueba o rechaza los comprobantes subidos por los clientes. Al aprobar, se registra el cobro automáticamente.</p>
      </header>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput (keyup)="applyFilter($event)" placeholder="Factura, cliente..." />
          </mat-form-field>

          <div *ngIf="loading" class="loading">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="dataSource" class="mat-elevation-z1">
              <ng-container matColumnDef="factura">
                <th mat-header-cell *matHeaderCellDef>Factura</th>
                <td mat-cell *matCellDef="let c">{{ facturaLabel(c.facturaId) }}</td>
              </ng-container>
              <ng-container matColumnDef="clienteId">
                <th mat-header-cell *matHeaderCellDef>Cliente</th>
                <td mat-cell *matCellDef="let c">#{{ c.clienteId }}</td>
              </ng-container>
              <ng-container matColumnDef="fechaSubida">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let c">{{ c.fechaSubida | date: 'dd/MM/yyyy HH:mm' }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let c">
                  <span class="badge pendiente">{{ c.estado }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let c">
                  <button mat-icon-button color="primary" matTooltip="Ver comprobante PDF" (click)="verComprobante(c)">
                    <mat-icon>picture_as_pdf</mat-icon>
                  </button>
                  <button mat-icon-button color="accent" matTooltip="Aprobar" (click)="aprobar(c)">
                    <mat-icon>check_circle</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" matTooltip="Rechazar" (click)="rechazar(c)">
                    <mat-icon>cancel</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>
            <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons></mat-paginator>
            <div *ngIf="dataSource.data.length === 0" class="empty">
              No hay comprobantes pendientes de revisión.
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
      .search-field {
        width: 100%;
        max-width: 360px;
        margin-bottom: 12px;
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
      .empty {
        text-align: center;
        padding: 32px;
        color: #64748b;
      }
    `,
  ],
})
export class RevisionComprobantesComponent implements OnInit, AfterViewInit {
  private paymentProofService = inject(PaymentProofService);
  private facturaService = inject(FacturaService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifyService);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<PaymentProof>([]);
  facturasMap = new Map<number, string>();
  loading = true;
  columnas = ['factura', 'clienteId', 'fechaSubida', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarDatos(): void {
    this.loading = true;
    forkJoin({
      comprobantes: this.paymentProofService.getComprobantesPendientes(),
      facturas: this.facturaService.getFacturas(),
    }).subscribe({
      next: ({ comprobantes, facturas }) => {
        facturas.forEach((f) => this.facturasMap.set(f.id, f.numeroFactura));
        this.dataSource.data = comprobantes;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.notify.error(apiErrorMessage(err, 'Error al cargar comprobantes'));
        this.loading = false;
      },
    });
  }

  facturaLabel(id: number): string {
    return this.facturasMap.get(id) || `#${id}`;
  }

  applyFilter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  verComprobante(c: PaymentProof): void {
    this.paymentProofService.descargarComprobante(c.id).subscribe({
      next: (blob) => {
        if (!blob || blob.size === 0) {
          this.notify.error('El comprobante PDF está vacío o no existe');
          return;
        }
        this.dialog.open(ProofPdfViewerDialogComponent, {
          width: '920px',
          maxWidth: '95vw',
          data: { blob, titulo: this.facturaLabel(c.facturaId) },
        });
      },
      error: (err) => {
        const fallback = 'No se pudo cargar el PDF del comprobante';
        if (err.error instanceof Blob) {
          err.error.text().then((text: string) => {
            try {
              const body = JSON.parse(text);
              this.notify.error(body.message || fallback);
            } catch {
              this.notify.error(apiErrorMessage(err, fallback));
            }
          });
          return;
        }
        this.notify.error(apiErrorMessage(err, fallback));
      },
    });
  }

  aprobar(c: PaymentProof): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '420px',
        data: {
          title: 'Aprobar comprobante',
          message: `¿Aprobar el comprobante de ${this.facturaLabel(c.facturaId)}? Se registrará el cobro y la factura pasará a PAGADA.`,
          confirmText: 'Aprobar',
          confirmColor: 'primary',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.paymentProofService.aprobarComprobante(c.id).subscribe({
          next: () => {
            this.notify.success('Comprobante aprobado. Cobro registrado.');
            this.cargarDatos();
          },
          error: (err) => this.notify.error(apiErrorMessage(err, 'Error al aprobar')),
        });
      });
  }

  rechazar(c: PaymentProof): void {
    this.dialog
      .open(RejectProofDialogComponent, { width: '440px', disableClose: true, data: {} })
      .afterClosed()
      .subscribe((comentario) => {
        const motivo = typeof comentario === 'string' ? comentario.trim() : '';
        if (!motivo) return;
        this.loading = true;
        this.paymentProofService.rechazarComprobante(c.id, motivo).subscribe({
          next: () => {
            this.notify.success('Comprobante rechazado. El cliente verá el motivo.');
            this.cargarDatos();
          },
          error: (err) => {
            this.loading = false;
            this.cdr.detectChanges();
            this.notify.error(apiErrorMessage(err, 'Error al rechazar el comprobante'));
          },
        });
      });
  }
}
