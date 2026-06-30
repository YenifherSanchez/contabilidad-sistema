import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Cliente } from '../../../../core/models/cliente.interface';
import { User } from '../../../../core/models/user.interface';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card *ngIf="!loading" class="perfil-card">
        <div class="hero-card">
          <div>
            <p class="eyebrow">Portal del cliente</p>
            <h1>Mi perfil</h1>
            <p class="hero-copy">Consulta tus datos y accede a facturas y comprobantes de forma rápida.</p>
          </div>
          <img src="/logo.svg" alt="ContaQuipu" class="hero-logo" />
        </div>

        <mat-card-content>
          <div class="profile-info" *ngIf="cliente">
            <div class="info-row">
              <label>Nombre</label>
              <span>{{ nombreDisplay }}</span>
            </div>
            <div class="info-row">
              <label>Email</label>
              <span>{{ emailDisplay }}</span>
            </div>
            <div class="info-row">
              <label>RUC</label>
              <span>{{ rucDisplay }}</span>
            </div>
            <div class="info-row">
              <label>Razón Social</label>
              <span>{{ razonSocialDisplay }}</span>
            </div>
            <div class="info-row">
              <label>Teléfono</label>
              <span>{{ telefonoDisplay }}</span>
            </div>
            <div class="info-row">
              <label>Dirección</label>
              <span>{{ direccionDisplay }}</span>
            </div>
          </div>

          <div class="actions" *ngIf="cliente">
            <button mat-raised-button color="primary" routerLink="/portal/mis-facturas">
              <mat-icon>receipt_long</mat-icon>
              Ver mis facturas
            </button>

            <button
              mat-stroked-button
              color="accent"
              [routerLink]="['/portal/subir-comprobante']"
              [queryParams]="{ facturaNumero: '', monto: '' }"
            >
              <mat-icon>upload_file</mat-icon>
              Subir comprobante
            </button>
          </div>

          <div *ngIf="!cliente" class="no-profile">
            <p>Aún no tienes un perfil de cliente vinculado. Solicita a un administrador o contador que lo cree para continuar.</p>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner diameter="44"></mat-spinner>
      </div>

      <div *ngIf="error" class="error-message">
        {{ error }}
      </div>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 24px;
        max-width: 900px;
        margin: 0 auto;
      }
      .perfil-card {
        border-radius: 24px;
        padding: 6px 0 10px;
        box-shadow: 0 20px 70px rgba(15, 23, 42, 0.12);
      }
      .hero-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 24px 28px 18px;
        background: linear-gradient(135deg, #0f172a, #172a48);
        color: white;
        border-radius: 24px 24px 0 0;
      }
      .eyebrow {
        margin: 0 0 6px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        font-size: 0.74rem;
        color: #93c5fd;
      }
      .hero-card h1 {
        margin: 0;
        font-size: 1.35rem;
      }
      .hero-copy {
        margin: 8px 0 0;
        color: #cbd5e1;
      }
      .hero-logo {
        width: 90px;
        height: 90px;
        border-radius: 18px;
        background: rgba(255,255,255,0.08);
        padding: 8px;
      }
      .profile-info {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 8px 2px 0;
      }
      .info-row {
        display: grid;
        grid-template-columns: 180px 1fr;
        gap: 20px;
        padding: 10px 0;
        border-bottom: 1px solid #eef2f7;
      }
      .info-row label {
        font-weight: 700;
        color: #334155;
      }
      .info-row span {
        color: #475569;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 22px;
      }
      .no-profile {
        margin-top: 16px;
        color: #475569;
        background: #f8fafc;
        border-radius: 16px;
        padding: 16px 18px;
      }
      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 44px;
      }
      .error-message {
        color: #dc2626;
        text-align: center;
        padding: 20px;
      }
    `,
  ],
})
export class PerfilComponent implements OnInit {
  private clienteService = inject(ClienteService);
  public authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  cliente: Cliente | null = null;
  loading = true;
  error = '';
  user: User | null = null;

  get nombreDisplay(): string {
    return this.cliente?.razonSocial || this.cliente?.nombre || '-';
  }

  get emailDisplay(): string {
    return this.cliente?.email || '-';
  }

  get rucDisplay(): string {
    return this.cliente?.ruc || '-';
  }

  get razonSocialDisplay(): string {
    return this.cliente?.razonSocial || '-';
  }

  get telefonoDisplay(): string {
    return this.cliente?.telefono || '-';
  }

  get direccionDisplay(): string {
    return this.cliente?.direccion || '-';
  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.loading = true;
    this.error = '';

    this.clienteService.getMyProfile().subscribe({
      next: (data) => {
        this.cliente = data;
        this.error = '';
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) {
          this.error =
            'Aún no hay un perfil de cliente vinculado a esta cuenta. Pide a un ADMIN o CONTADOR que cree tu cliente con tu email y contraseña.';
        } else {
          console.error('Error al cargar perfil:', error);
          this.error = 'Error al cargar perfil';
        }
        this.cliente = null;
        this.loading = false;
      },
    });
  }
}

