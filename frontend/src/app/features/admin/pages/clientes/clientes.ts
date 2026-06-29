import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { Cliente } from '../../../../core/models/cliente.interface';
import { MatDialog } from '@angular/material/dialog';
import { ClienteFormDialogComponent } from './cliente-form-dialog/cliente-form-dialog.component';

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
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
          <div *ngIf="!loading">
            <table mat-table [dataSource]="clientes" class="mat-elevation-z2">
              <ng-container matColumnDef="id">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.id }}</td>
              </ng-container>
              <ng-container matColumnDef="ruc">
                <th mat-header-cell *matHeaderCellDef>RUC</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.ruc }}</td>
              </ng-container>
              <ng-container matColumnDef="razonSocial">
                <th mat-header-cell *matHeaderCellDef>Razón Social</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.razonSocial }}</td>
              </ng-container>
              <ng-container matColumnDef="email">
                <th mat-header-cell *matHeaderCellDef>Email</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.email }}</td>
              </ng-container>
              <ng-container matColumnDef="telefono">
                <th mat-header-cell *matHeaderCellDef>Teléfono</th>
                <td mat-cell *matCellDef="let cliente">{{ cliente.telefono || '-' }}</td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let cliente">
                  <button mat-icon-button color="primary" (click)="editarCliente(cliente.id)">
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
            <div *ngIf="clientes.length === 0" class="no-data">
              <p>No hay clientes registrados.</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 20px; max-width: 1200px; margin: 0 auto; }
    mat-card-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 0; }
    mat-card-title h1 { margin: 0; color: #333; }
    .loading-spinner { display: flex; justify-content: center; padding: 40px; }
    table { width: 100%; margin-top: 16px; }
    .no-data { text-align: center; padding: 40px; color: #666; }
    .mat-column-acciones { width: 120px; text-align: center; }
  `],
})
export class Clientes implements OnInit {
  private clienteService = inject(ClienteService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef); // ← nuevo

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
        console.log('✅ Datos recibidos:', data);
        this.clientes = data;
        this.loading = false;
        this.cdr.detectChanges(); // ← nuevo
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.snackBar.open('❌ Error al cargar clientes', 'Cerrar', { duration: 3000 });
        this.loading = false;
        this.cdr.detectChanges(); // ← nuevo
      },
    });
  }

  nuevoCliente(): void {
    const dialogRef = this.dialog.open(ClienteFormDialogComponent, {
      width: '600px',
      data: { cliente: null },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.cargarClientes();
    });
  }

  editarCliente(id: number): void {
    const cliente = this.clientes.find((c) => c.id === id);
    if (!cliente) {
      this.snackBar.open('❌ Cliente no encontrado', 'Cerrar', { duration: 3000 });
      return;
    }
    const dialogRef = this.dialog.open(ClienteFormDialogComponent, {
      width: '600px',
      data: { cliente },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.cargarClientes();
    });
  }

  eliminarCliente(id: number): void {
    if (confirm(`¿Estás seguro de eliminar el cliente ${id}?`)) {
      this.clienteService.deleteCliente(id).subscribe({
        next: () => {
          this.snackBar.open('✅ Cliente eliminado', 'Cerrar', { duration: 3000 });
          this.cargarClientes();
        },
        error: (error) => {
          console.error('Error al eliminar cliente:', error);
          this.snackBar.open('❌ Error al eliminar cliente', 'Cerrar', { duration: 3000 });
        },
      });
    }
  }
}