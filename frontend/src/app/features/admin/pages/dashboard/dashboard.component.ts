import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ClienteService } from '../../../../core/services/cliente.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { CobroService } from '../../../../core/services/cobro.service';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { NotifyService } from '../../../../shared/services/notify.service';

interface DashboardStats {
  clientes: number;
  facturas: number;
  facturasPendientes: number;
  cobros: number;
  comprobantesPendientes: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Panel administrativo</p>
          <h1>Dashboard</h1>
          <p class="subtitle">Resumen del sistema contable</p>
        </div>
      </header>

      <div *ngIf="loading" class="loading">
        <mat-spinner diameter="44"></mat-spinner>
      </div>

      <div *ngIf="!loading" class="stats-grid">
        <mat-card class="stat-card accent-blue">
          <mat-icon>people</mat-icon>
          <div>
            <span class="stat-value">{{ stats.clientes }}</span>
            <span class="stat-label">Clientes</span>
          </div>
        </mat-card>
        <mat-card class="stat-card accent-indigo">
          <mat-icon>receipt_long</mat-icon>
          <div>
            <span class="stat-value">{{ stats.facturas }}</span>
            <span class="stat-label">Facturas</span>
          </div>
        </mat-card>
        <mat-card class="stat-card accent-amber">
          <mat-icon>pending_actions</mat-icon>
          <div>
            <span class="stat-value">{{ stats.facturasPendientes }}</span>
            <span class="stat-label">Facturas pendientes</span>
          </div>
        </mat-card>
        <mat-card class="stat-card accent-green">
          <mat-icon>payments</mat-icon>
          <div>
            <span class="stat-value">{{ stats.cobros }}</span>
            <span class="stat-label">Cobros</span>
          </div>
        </mat-card>
        <mat-card class="stat-card accent-red">
          <mat-icon>fact_check</mat-icon>
          <div>
            <span class="stat-value">{{ stats.comprobantesPendientes }}</span>
            <span class="stat-label">Comprobantes por revisar</span>
          </div>
        </mat-card>
      </div>

      <div *ngIf="!loading" class="actions-grid">
        <mat-card class="action-card">
          <h3>Acciones rápidas</h3>
          <div class="action-buttons">
            <a mat-raised-button color="primary" routerLink="/admin/clientes">
              <mat-icon>person_add</mat-icon> Nuevo cliente
            </a>
            <a mat-raised-button color="accent" routerLink="/admin/contadores">
              <mat-icon>badge</mat-icon> Crear contador
            </a>
            <a mat-stroked-button routerLink="/admin/facturas">
              <mat-icon>add</mat-icon> Generar factura
            </a>
            <a mat-stroked-button routerLink="/admin/cobros">
              <mat-icon>paid</mat-icon> Ver cobros
            </a>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .page {
        padding: 24px;
        max-width: 1200px;
        margin: 0 auto;
      }
      .page-header {
        margin-bottom: 24px;
      }
      .eyebrow {
        margin: 0;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        font-size: 0.72rem;
        color: #6366f1;
        font-weight: 700;
      }
      h1 {
        margin: 6px 0;
      }
      .subtitle {
        margin: 0;
        color: #64748b;
      }
      .loading {
        display: flex;
        justify-content: center;
        padding: 48px;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
        margin-bottom: 24px;
      }
      .stat-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
      }
      .stat-card mat-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
        opacity: 0.9;
      }
      .stat-value {
        display: block;
        font-size: 1.5rem;
        font-weight: 700;
        line-height: 1.1;
      }
      .stat-label {
        color: #64748b;
        font-size: 0.85rem;
      }
      .accent-blue {
        border-left: 4px solid #3b82f6;
      }
      .accent-indigo {
        border-left: 4px solid #6366f1;
      }
      .accent-amber {
        border-left: 4px solid #f59e0b;
      }
      .accent-green {
        border-left: 4px solid #22c55e;
      }
      .accent-red {
        border-left: 4px solid #ef4444;
      }
      .action-card {
        padding: 20px;
      }
      .action-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 12px;
      }
      .action-buttons a mat-icon {
        margin-right: 6px;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private facturaService = inject(FacturaService);
  private cobroService = inject(CobroService);
  private proofService = inject(PaymentProofService);
  private notify = inject(NotifyService);

  loading = true;
  stats: DashboardStats = {
    clientes: 0,
    facturas: 0,
    facturasPendientes: 0,
    cobros: 0,
    comprobantesPendientes: 0,
  };

  ngOnInit(): void {
    forkJoin({
      clientes: this.clienteService.getClientes().pipe(catchError(() => of([]))),
      facturas: this.facturaService.getFacturas().pipe(catchError(() => of([]))),
      cobros: this.cobroService.getCobros().pipe(catchError(() => of([]))),
      pendientes: this.proofService.getComprobantesPendientes().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ clientes, facturas, cobros, pendientes }) => {
        this.stats = {
          clientes: clientes.length,
          facturas: facturas.length,
          facturasPendientes: facturas.filter((f) => f.estado === 'PENDIENTE').length,
          cobros: cobros.length,
          comprobantesPendientes: pendientes.length,
        };
        this.loading = false;
      },
      error: () => {
        this.notify.error('No se pudo cargar el dashboard');
        this.loading = false;
      },
    });
  }
}
