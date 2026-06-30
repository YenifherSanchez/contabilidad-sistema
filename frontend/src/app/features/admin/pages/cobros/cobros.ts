import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { CobroService } from '../../../../core/services/cobro.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { Cobro } from '../../../../core/models/cobro.interface';
import { RegistrarCobroDialogComponent } from './registrar-cobro-dialog/registrar-cobro-dialog';
import { apiErrorMessage } from '../../../../core/utils/http.util';

@Component({
  selector: 'app-cobros',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>💰 Gestión de Cobros</h1>
          </mat-card-title>
          <mat-card-actions align="end">
            <button mat-raised-button color="primary" (click)="abrirDialogoCobro()">
              <mat-icon>add</mat-icon> Registrar Cobro
            </button>
          </mat-card-actions>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="cobros" class="mat-elevation-z2">
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let c">{{ c.id }}</td>
              </ng-container>

              <ng-container matColumnDef="facturaNumero">
                <th mat-header-cell *matHeaderCellDef>Factura</th>
                <td mat-cell *matCellDef="let c">{{ c.facturaNumero || '-' }}</td>
              </ng-container>

              <ng-container matColumnDef="cliente">
                <th mat-header-cell *matHeaderCellDef>Cliente</th>
                <td mat-cell *matCellDef="let c">
                  {{ c.clienteNombre || 'Cliente ' + c.clienteId }}
                </td>
              </ng-container>

              <ng-container matColumnDef="monto">
                <th mat-header-cell *matHeaderCellDef>Monto</th>
                <td mat-cell *matCellDef="let c">S/ {{ c.monto | number: '1.2-2' }}</td>
              </ng-container>

              <ng-container matColumnDef="fechaCobro">
                <th mat-header-cell *matHeaderCellDef>Fecha Cobro</th>
                <td mat-cell *matCellDef="let c">{{ c.fechaCobro | date: 'dd/MM/yyyy' }}</td>
              </ng-container>

              <ng-container matColumnDef="metodoPago">
                <th mat-header-cell *matHeaderCellDef>Método</th>
                <td mat-cell *matCellDef="let c">{{ c.metodoPago | titlecase }}</td>
              </ng-container>

              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let c">
                  <span [class]="'estado ' + c.estado.toLowerCase()">{{ c.estado }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let c">
                  <button mat-icon-button color="primary" (click)="verDetalle(c.id)">
                    <mat-icon>visibility</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>

            <div *ngIf="cobros.length === 0" class="no-data">
              <p>No hay cobros registrados.</p>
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
      .estado.completado {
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
export class CobrosComponent implements OnInit {
  private cobroService = inject(CobroService);
  private facturaService = inject(FacturaService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  cobros: Cobro[] = [];
  loading = true;
  columnas: string[] = [
    'id',
    'facturaNumero',
    'cliente',
    'monto',
    'fechaCobro',
    'metodoPago',
    'estado',
    'acciones',
  ];

  ngOnInit(): void {
    this.cargarCobros();
  }

  cargarCobros(): void {
    this.loading = true;
    this.cobroService.getCobros().subscribe({
      next: (data) => {
        this.cobros = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar cobros:', error);
        this.snackBar.open('❌ ' + apiErrorMessage(error, 'Error al cargar cobros'), 'Cerrar', { duration: 5000 });
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  abrirDialogoCobro(): void {
    const dialogRef = this.dialog.open(RegistrarCobroDialogComponent, {
      width: '500px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.cargarCobros();
      }
    });
  }

  verDetalle(id: number): void {
    this.snackBar.open(`📄 Detalle del cobro ${id} (próximamente)`, 'Cerrar', { duration: 2000 });
  }
}
