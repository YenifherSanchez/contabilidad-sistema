import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { FacturaService } from '../../../../core/services/factura.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ClienteService } from '../../../../core/services/cliente.service';
import { Factura } from '../../../../core/models/factura.interface';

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
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>📋 Mis Facturas</h1>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <div *ngIf="!loading">
            <table mat-table [dataSource]="facturas" class="mat-elevation-z2">
              <ng-container matColumnDef="numeroFactura">
                <th mat-header-cell *matHeaderCellDef>Nº Factura</th>
                <td mat-cell *matCellDef="let f">{{ f.numeroFactura }}</td>
              </ng-container>

              <ng-container matColumnDef="fechaEmision">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let f">{{ f.fechaEmision | date: 'dd/MM/yyyy' }}</td>
              </ng-container>

              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>Monto Total</th>
                <td mat-cell *matCellDef="let f">S/ {{ f.total | number: '1.2-2' }}</td>
              </ng-container>

              <ng-container matColumnDef="igv">
                <th mat-header-cell *matHeaderCellDef>IGV</th>
                <td mat-cell *matCellDef="let f">S/ {{ f.igv | number: '1.2-2' }}</td>
              </ng-container>

              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let f">
                  <span [class]="'estado ' + f.estado.toLowerCase()">{{ f.estado }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let f">
                  <button mat-icon-button color="primary" (click)="descargarFactura(f.id)">
                    <mat-icon>download</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>

            <div *ngIf="facturas.length === 0" class="no-data">
              <p>No tienes facturas registradas.</p>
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
      .estado.pagada {
        background-color: #d4edda;
        color: #155724;
      }
    `,
  ],
})
export class MisFacturasComponent implements OnInit {
  private facturaService = inject(FacturaService);
  private authService = inject(AuthService);
  private clienteService = inject(ClienteService);
  private snackBar = inject(MatSnackBar);

  facturas: Factura[] = [];
  loading = true;
  columnas: string[] = ['numeroFactura', 'fechaEmision', 'total', 'igv', 'estado', 'acciones'];

  ngOnInit(): void {
    this.cargarFacturas();
  }

  cargarFacturas(): void {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    if (user) {
      this.clienteService.getClienteByUserId(user.userId).subscribe({
        next: (cliente) => {
          this.facturaService.getFacturasPorCliente(cliente.id).subscribe({
            next: (data) => {
              this.facturas = data;
              this.loading = false;
            },
            error: (error) => {
              console.error('Error al cargar facturas:', error);
              this.snackBar.open('❌ Error al cargar facturas', 'Cerrar', { duration: 3000 });
              this.loading = false;
            },
          });
        },
        error: (error) => {
          console.error('Error al cargar cliente:', error);
          this.snackBar.open('❌ Error al cargar cliente', 'Cerrar', { duration: 3000 });
          this.loading = false;
        },
      });
    }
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
      error: (error) => {
        console.error('Error al descargar factura:', error);
        this.snackBar.open('❌ Error al descargar factura', 'Cerrar', { duration: 3000 });
      },
    });
  }
}
