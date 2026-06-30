import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDialog } from '@angular/material/dialog';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { Cliente } from '../../../../core/models/cliente.interface';
import { ClienteFormDialogComponent } from './cliente-form-dialog/cliente-form-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../../../core/utils/http.util';
import { NotifyService } from '../../../../shared/services/notify.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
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
            <h1>👥 Listado de Clientes</h1>
          </mat-card-title>
          <mat-card-actions align="end">
            <button mat-raised-button color="primary" (click)="nuevoCliente()">
              <mat-icon>add</mat-icon> Nuevo Cliente
            </button>
          </mat-card-actions>
        </mat-card-header>
        <mat-card-content>
          <!-- Loading -->
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <!-- Tabla -->
          <div *ngIf="!loading">
            <table mat-table [dataSource]="clientes" class="mat-elevation-z2">
              <!-- ID -->
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.id }}</td>
              </ng-container>

              <!-- RUC -->
              <ng-container matColumnDef="ruc">
                <th mat-header-cell *matHeaderCellDef>RUC</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.ruc }}</td>
              </ng-container>

              <!-- Razón Social -->
              <ng-container matColumnDef="razonSocial">
                <th mat-header-cell *matHeaderCellDef>Razón Social</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.razonSocial }}</td>
              </ng-container>

              <!-- Email -->
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.email }}</td>
              </ng-container>

              <!-- Teléfono -->
              <ng-container matColumnDef="telefono">
                <th mat-header-cell *matHeaderCellDef>Teléfono</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.telefono || '-' }}</td>
              </ng-container>

              <!-- Acciones -->
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let cliente">
                  <button mat-icon-button color="primary" (click)="editarCliente(cliente)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="eliminarCliente(cliente.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"></tr>
            </table>

            <!-- Sin datos -->
            <div *ngIf="clientes.length === 0" class="no-data">
              <p>No hay clientes registrados.</p>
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
      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 0;
      }
      mat-card-title h1 {
        margin: 0;
        color: #333;
      }
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      table {
        width: 100%;
        margin-top: 16px;
      }
      .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
      }
      .mat-column-acciones {
        width: 120px;
        text-align: center;
      }
    `,
  ],
})
export class ClientesComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private notify = inject(NotifyService);
  private dialog = inject(MatDialog);

  clientes: Cliente[] = [];
  loading = true;
  columnas: string[] = ['id', 'ruc', 'razonSocial', 'email', 'telefono', 'acciones'];

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.loading = true;
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar clientes:', error);
        this.notify.error(apiErrorMessage(error, 'Error al cargar clientes'));
        this.loading = false;
      },
    });
  }

  nuevoCliente(): void {
    const dialogRef = this.dialog.open(ClienteFormDialogComponent, {
      width: '600px',
      data: { cliente: null },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.cargarClientes();
      }
    });
  }

  editarCliente(cliente: Cliente): void {
    const dialogRef = this.dialog.open(ClienteFormDialogComponent, {
      width: '600px',
      data: { cliente },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.cargarClientes();
      }
    });
  }

  eliminarCliente(id: number): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '420px',
        data: {
          title: 'Eliminar cliente',
          message: '¿Estás seguro de eliminar este cliente? Esta acción no se puede deshacer.',
          confirmText: 'Eliminar',
          confirmColor: 'warn',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.clienteService.deleteCliente(id).subscribe({
          next: () => {
            this.notify.success('Cliente eliminado');
            this.cargarClientes();
          },
          error: (error) => {
            console.error('Error al eliminar cliente:', error);
            this.notify.error(apiErrorMessage(error, 'Error al eliminar cliente'));
          },
        });
      });
  }
}
