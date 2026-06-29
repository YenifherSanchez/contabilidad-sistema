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
      <span class="logo">📊 Contabilidad App</span>
      <span class="spacer"></span>

      <ng-container *ngIf="authService.getCurrentUser() as user">
        <!-- ADMIN -->
        <ng-container *ngIf="user.rol === 'ADMIN'">
          <a mat-button routerLink="/admin/clientes" routerLinkActive="active-link">
            <mat-icon>people</mat-icon> Clientes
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
          <a mat-button routerLink="/portal/subir-comprobante" routerLinkActive="active-link">
            <mat-icon>upload_file</mat-icon> Subir Comprobante
          </a>
        </ng-container>

        <!-- Usuario y Logout -->
        <button mat-button [matMenuTriggerFor]="menu" class="user-menu">
          <mat-icon>account_circle</mat-icon>
          {{ user.email }}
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
      background: #1a1a2e;
      color: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .logo {
      font-weight: 600;
      font-size: 1.2rem;
      margin-right: 30px;
      color: white;
    }
    .spacer {
      flex: 1 1 auto;
    }
    a[mat-button] {
      color: rgba(255,255,255,0.75);
      margin: 0 4px;
      border-radius: 8px;
      font-weight: 500;
      transition: all 0.2s ease;
    }
    a[mat-button]:hover {
      color: white;
      background: rgba(255,255,255,0.12);
    }
    a[mat-button].active-link {
      color: white;
      background: rgba(255,255,255,0.2);
      border-bottom: 2px solid #7c83fd;
    }
    .user-menu {
      color: rgba(255,255,255,0.85);
      margin-left: 16px;
      border-left: 1px solid rgba(255,255,255,0.2);
      padding-left: 16px;
    }
    .user-menu:hover {
      color: white;
      background: rgba(255,255,255,0.1);
    }
    mat-icon {
      margin-right: 4px;
      font-size: 18px;
      height: 18px;
      width: 18px;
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