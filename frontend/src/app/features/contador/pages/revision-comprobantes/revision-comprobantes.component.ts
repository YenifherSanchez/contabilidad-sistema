import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { PaymentProof } from '../../../../core/models/payment-proof.interface';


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
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>✅ Revisión de Comprobantes de Pago</h1>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="comprobantes" class="mat-elevation-z2">
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let c">{{ c.id }}</td>
              </ng-container>

              <ng-container matColumnDef="clienteId">
                <th mat-header-cell *matHeaderCellDef>Cliente ID</th>
                <td mat-cell *matCellDef="let c">{{ c.clienteId }}</td>
              </ng-container>

              <ng-container matColumnDef="facturaId">
                <th mat-header-cell *matHeaderCellDef>Factura ID</th>
                <td mat-cell *matCellDef="let c">{{ c.facturaId }}</td>
              </ng-container>

              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let c">
                  <span [class]="'estado ' + c.estado.toLowerCase()">{{ c.estado }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="fechaSubida">
                <th mat-header-cell *matHeaderCellDef>Fecha Subida</th>
                <td mat-cell *matCellDef="let c">{{ c.fechaSubida | date: 'dd/MM/yyyy HH:mm' }}</td>
              </ng-container>

              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let c">
                  <button
                    mat-icon-button
                    color="primary"
                    (click)="descargarComprobante(c)"
                    matTooltip="Descargar"
                  >
                    <mat-icon>download</mat-icon>
                  </button>
                  <button
                    *ngIf="c.estado === 'PENDIENTE'"
                    mat-icon-button
                    color="accent"
                    (click)="aprobarComprobante(c.id)"
                    matTooltip="Aprobar"
                  >
                    <mat-icon>check_circle</mat-icon>
                  </button>
                  <button
                    *ngIf="c.estado === 'PENDIENTE'"
                    mat-icon-button
                    color="warn"
                    (click)="rechazarComprobante(c.id)"
                    matTooltip="Rechazar"
                  >
                    <mat-icon>cancel</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>

            <div *ngIf="comprobantes.length === 0" class="no-data">
              <p>No hay comprobantes para revisar.</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
      }
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      table {
        width: 100%;
      }
      .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
      }
      .estado {
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: bold;
      }
      .estado.pendiente {
        background-color: #fff3cd;
        color: #856404;
      }
      .estado.aprobado {
        background-color: #d4edda;
        color: #155724;
      }
      .estado.rechazado {
        background-color: #f8d7da;
        color: #721c24;
      }
    `,
  ],
})
export class RevisionComprobantesComponent implements OnInit {
  private paymentProofService = inject(PaymentProofService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  comprobantes: PaymentProof[] = [];
  loading = true;
  columnas: string[] = ['id', 'clienteId', 'facturaId', 'estado', 'fechaSubida', 'acciones'];

  ngOnInit(): void {
    this.cargarComprobantes();
  }

  cargarComprobantes(): void {
    this.loading = true;
    this.paymentProofService.getComprobantesPendientes().subscribe({
      next: (data: any) => {
        this.comprobantes = data;
        this.loading = false;
        this.cdr.detectChanges(); // ✅ AHORA EXISTE
      },
      error: (error: any) => {
        console.error('Error al cargar comprobantes:', error);
        this.snackBar.open('❌ Error al cargar comprobantes', 'Cerrar', { duration: 3000 });
        this.loading = false;
        this.cdr.detectChanges(); // ✅ AHORA EXISTE
      },
    });
  }

  descargarComprobante(comprobante: PaymentProof): void {
    this.snackBar.open('📥 Descargando comprobante...', 'Cerrar', { duration: 2000 });
  }

  aprobarComprobante(id: number): void {
    if (confirm('¿Aprobar este comprobante?')) {
      this.paymentProofService.aprobarComprobante(id).subscribe({
        next: () => {
          this.snackBar.open('✅ Comprobante aprobado', 'Cerrar', { duration: 3000 });
          this.cargarComprobantes();
        },
        error: (error) => {
          console.error('Error al aprobar comprobante:', error);
          this.snackBar.open('❌ Error al aprobar comprobante', 'Cerrar', { duration: 3000 });
        },
      });
    }
  }

  rechazarComprobante(id: number): void {
    const observaciones = prompt('¿Por qué rechazas este comprobante?');
    if (observaciones) {
      this.paymentProofService.rechazarComprobante(id, observaciones).subscribe({
        next: () => {
          this.snackBar.open('✅ Comprobante rechazado', 'Cerrar', { duration: 3000 });
          this.cargarComprobantes();
        },
        error: (error) => {
          console.error('Error al rechazar comprobante:', error);
          this.snackBar.open('❌ Error al rechazar comprobante', 'Cerrar', { duration: 3000 });
        },
      });
    }
  }
}
