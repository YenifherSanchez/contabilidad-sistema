import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
  ],
  template: `
    <mat-toolbar class="navbar">
      <div class="brand-wrapper">
        <img src="/logo-contaquipu.png" alt="" class="brand-mark" aria-hidden="true" />
        <div class="brand-text">
          <span class="brand-name">ContaQuipu</span>
          <span class="brand-tagline">Sistema de contabilidad</span>
        </div>
      </div>
      <span class="spacer"></span>

      <ng-container *ngIf="authService.getCurrentUser() as user">
        <!-- ADMIN -->
        <ng-container *ngIf="user.rol === 'ADMIN'">
          <a mat-button routerLink="/admin/dashboard" routerLinkActive="active-link">
            <mat-icon>dashboard</mat-icon> Dashboard
          </a>
          <a mat-button routerLink="/admin/clientes" routerLinkActive="active-link">
            <mat-icon>people</mat-icon> Clientes
          </a>
          <a mat-button routerLink="/admin/contadores" routerLinkActive="active-link">
            <mat-icon>badge</mat-icon> Contadores
          </a>
          <a mat-button routerLink="/admin/facturas" routerLinkActive="active-link">
            <mat-icon>receipt</mat-icon> Facturas
          </a>
          <a mat-button routerLink="/admin/cobros" routerLinkActive="active-link">
            <mat-icon>payments</mat-icon> Cobros
          </a>
        </ng-container>

        <!-- CONTADOR -->
        <ng-container *ngIf="user.rol === 'CONTADOR'">
          <a mat-button routerLink="/contador/revision" routerLinkActive="active-link">
            <mat-icon>fact_check</mat-icon> Revisar Comprobantes
          </a>
        </ng-container>

        <!-- USUARIO -->
        <ng-container *ngIf="user.rol === 'USUARIO'">
          <a mat-button routerLink="/portal/perfil" routerLinkActive="active-link">
            <mat-icon>account_circle</mat-icon> Mi Perfil
          </a>
          <a mat-button routerLink="/portal/mis-facturas" routerLinkActive="active-link">
            <mat-icon>receipt_long</mat-icon> Mis Facturas
          </a>
          <a mat-button routerLink="/portal/mis-comprobantes" routerLinkActive="active-link">
            <mat-icon>fact_check</mat-icon> Mis Comprobantes
          </a>
          <a mat-button routerLink="/portal/subir-comprobante" routerLinkActive="active-link">
            <mat-icon>upload_file</mat-icon> Subir Comprobante
          </a>
        </ng-container>

        <!-- Usuario y Logout -->
        <button mat-button [matMenuTriggerFor]="menu" class="user-menu">
          <mat-icon>account_circle</mat-icon>
          <span class="user-info">
            <span class="user-email">{{ user.email }}</span>
            <span class="user-role">{{ user.rol }}</span>
          </span>
          <mat-icon>arrow_drop_down</mat-icon>
        </button>
        <mat-menu #menu="matMenu">
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon> Cerrar Sesión
          </button>
        </mat-menu>
      </ng-container>
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      padding: 0 20px;
      min-height: 64px;
      background: linear-gradient(90deg, #1a1f2e 0%, #222033 100%);
      color: white;
      box-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .brand-wrapper {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .brand-mark {
      width: 44px;
      height: 44px;
      object-fit: cover;
      object-position: top center;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
      flex-shrink: 0;
    }
    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }
    .brand-name {
      font-weight: 700;
      font-size: 0.9375rem;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: #e8eaed;
    }
    .brand-tagline {
      font-size: 0.6875rem;
      color: rgba(232, 234, 237, 0.62);
      letter-spacing: 0.04em;
      margin-top: 2px;
    }
    .spacer {
      flex: 1 1 auto;
    }
    a[mat-button] {
      color: rgba(255,255,255,0.78);
      margin: 0 2px;
      border-radius: 8px;
      font-weight: 500;
      font-size: 0.8125rem;
      transition: all 0.2s ease;
    }
    a[mat-button]:hover {
      color: white;
      background: rgba(255,255,255,0.1);
    }
    a[mat-button].active-link {
      color: white;
      background: rgba(255,255,255,0.14);
    }
    .user-menu {
      color: rgba(255,255,255,0.88);
      margin-left: 12px;
      border-left: 1px solid rgba(255,255,255,0.12);
      padding-left: 12px;
      font-size: 0.8125rem;
    }
    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      line-height: 1.2;
      margin: 0 4px;
    }
    .user-email {
      font-size: 0.8125rem;
    }
    .user-role {
      font-size: 0.6875rem;
      opacity: 0.7;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .user-menu:hover {
      color: white;
      background: rgba(255,255,255,0.08);
    }
    mat-icon {
      margin-right: 4px;
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    @media (max-width: 960px) {
      .brand-mark {
        width: 36px;
        height: 36px;
      }
      .brand-name {
        font-size: 0.8125rem;
      }
      .brand-tagline {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }
}