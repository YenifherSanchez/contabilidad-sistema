import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Cliente } from '../../../../core/models/cliente.interface';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card *ngIf="!loading">
        <mat-card-header>
          <mat-card-title>
            <h1>👤 Mi Perfil</h1>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="profile-info">
            <div class="info-row">
              <label>Nombre:</label>
              <span>{{ cliente?.razonSocial || cliente?.nombre || '-' }}</span>
            </div>
            <div class="info-row">
              <label>Email:</label>
              <span>{{ cliente?.email }}</span>
            </div>
            <div class="info-row">
              <label>RUC:</label>
              <span>{{ cliente?.ruc }}</span>
            </div>
            <div class="info-row">
              <label>Razón Social:</label>
              <span>{{ cliente?.razonSocial }}</span>
            </div>
            <div class="info-row">
              <label>Teléfono:</label>
              <span>{{ cliente?.telefono || '-' }}</span>
            </div>
            <div class="info-row">
              <label>Dirección:</label>
              <span>{{ cliente?.direccion || '-' }}</span>
            </div>
            <div class="info-row">
              <label>Email para Factura:</label>
              <span>{{ cliente?.email || '-' }}</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <div *ngIf="error" class="error-message">
        {{ error }}
      </div>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
        max-width: 800px;
        margin: 0 auto;
      }
      .profile-info {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .info-row {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 20px;
      }
      .info-row label {
        font-weight: bold;
        color: #333;
      }
      .info-row span {
        color: #666;
      }
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }
      .error-message {
        color: red;
        text-align: center;
        padding: 20px;
      }
    `,
  ],
})
export class PerfilComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  cliente: Cliente | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    if (user) {
      this.clienteService.getClienteByUserId(user.userId).subscribe({
        next: (data) => {
          this.cliente = data;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar perfil:', error);
          this.error = 'Error al cargar perfil';
          this.snackBar.open('❌ Error al cargar perfil', 'Cerrar', { duration: 3000 });
          this.loading = false;
        },
      });
    }
  }
}
