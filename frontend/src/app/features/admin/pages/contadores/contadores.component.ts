import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, switchMap, throwError } from 'rxjs';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { ContadorService } from '../../../../core/services/contador.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Contador } from '../../../../core/models/contador.interface';
import { apiErrorMessage } from '../../../../core/utils/http.util';
import { AuthUserResponse } from '../../../../core/models/user.interface';
import { NotifyService } from '../../../../shared/services/notify.service';

@Component({
  selector: 'app-contadores',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule,
    MatProgressSpinnerModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>👨‍💼 Contadores</h1>
            <p>Agrega un contador y crea su perfil para que pueda revisar comprobantes.</p>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-grid">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nombre completo</mat-label>
              <input matInput formControlName="nombre" placeholder="Nombre del contador" />
              <mat-error *ngIf="form.get('nombre')?.invalid && form.get('nombre')?.touched">
                El nombre es obligatorio
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" placeholder="contador@empresa.com" />
              <mat-error *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
                <span *ngIf="form.get('email')?.errors?.['required']">El email es obligatorio</span>
                <span *ngIf="form.get('email')?.errors?.['email']">Ingresa un email válido</span>
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Contraseña</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
              <mat-error *ngIf="form.get('password')?.invalid && form.get('password')?.touched">
                <span *ngIf="form.get('password')?.errors?.['required']">La contraseña es obligatoria</span>
                <span *ngIf="form.get('password')?.errors?.['minlength']">Mínimo 6 caracteres</span>
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Teléfono</mat-label>
              <input matInput formControlName="telefono" placeholder="Opcional" />
            </mat-form-field>

            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || creating">
                <mat-icon>person_add</mat-icon>
                {{ creating ? 'Creando...' : 'Crear contador' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card class="mt-24">
        <mat-card-header>
          <mat-card-title>
            <h2>Contadores registrados</h2>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loading" class="spinner-wrapper">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
          <table mat-table [dataSource]="contadores" class="mat-elevation-z2" *ngIf="!loading && contadores.length > 0">
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef>ID</th>
              <td mat-cell *matCellDef="let contador">{{ contador.id }}</td>
            </ng-container>
            <ng-container matColumnDef="nombre">
              <th mat-header-cell *matHeaderCellDef>Nombre</th>
              <td mat-cell *matCellDef="let contador">{{ contador.nombre }}</td>
            </ng-container>
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let contador">{{ contador.email }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let contador">{{ contador.estado || 'ACTIVO' }}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
          <div *ngIf="!loading && contadores.length === 0" class="no-data">
            <p>No hay contadores registrados aún.</p>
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
      mat-card {
        margin-bottom: 24px;
      }
      .form-grid {
        display: grid;
        gap: 18px;
      }
      .full-width {
        width: 100%;
      }
      .form-actions {
        display: flex;
        justify-content: flex-end;
      }
      .mt-24 {
        margin-top: 24px;
      }
      .spinner-wrapper {
        display: flex;
        justify-content: center;
        padding: 24px 0;
      }
      .no-data {
        text-align: center;
        padding: 20px 0;
        color: #666;
      }
    `,
  ],
})
export class ContadoresComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private contadorService = inject(ContadorService);
  private notify = inject(NotifyService);

  contadores: Contador[] = [];
  loading = false;
  creating = false;
  columns = ['id', 'nombre', 'email', 'estado'];

  form: FormGroup = this.fb.group({
    nombre: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    telefono: [''],
  });

  ngOnInit(): void {
    this.cargarContadores();
  }

  cargarContadores(): void {
    this.loading = true;
    this.contadorService.getContadores().subscribe({
      next: (data) => {
        this.contadores = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar contadores:', error);
        this.notify.error(apiErrorMessage(error, 'Error al cargar contadores'));
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const current = this.authService.getCurrentUser();
    if (!current || current.rol !== 'ADMIN' || !this.authService.getToken()) {
      this.notify.error('Debes iniciar sesión como ADMIN para crear contadores');
      return;
    }

    this.creating = true;
    const nombre = String(this.form.get('nombre')?.value).trim();
    const email = String(this.form.get('email')?.value).trim();
    const password = String(this.form.get('password')?.value).trim();
    const telefono = this.form.get('telefono')?.value
      ? String(this.form.get('telefono')?.value).trim()
      : '';

    const registerData = {
      email,
      password,
      rol: 'CONTADOR' as const,
    };

    this.authService
      .registerWithRole(registerData)
      .pipe(
        catchError((error) => {
          const raw =
            typeof error.error === 'string'
              ? error.error
              : error.error?.message || '';
          if (raw.toLowerCase().includes('email ya existe')) {
            return this.authService.lookupUserByEmail(email);
          }
          return throwError(() => error);
        }),
        switchMap((user: AuthUserResponse) => {
          const userId = user.userId;
          if (!userId) {
            return throwError(() => ({ error: 'No se recibió userId del servicio de autenticación' }));
          }
          const duplicado = this.contadores.find(
            (c) => c.email === email || c.userId === userId,
          );
          if (duplicado) {
            return throwError(() => ({
              error: 'Ya existe un perfil de contador para este email. Puede iniciar sesión directamente.',
            }));
          }
          if (user.rol && user.rol !== 'CONTADOR') {
            return throwError(() => ({
              error: `El email ya está registrado con rol ${user.rol}. Usa otro email para el contador.`,
            }));
          }
          return this.contadorService.createContador({ nombre, email, telefono, userId });
        }),
      )
      .subscribe({
        next: () => {
          this.notify.success('Contador creado. Puede ingresar con su email y contraseña.');
          this.form.reset();
          this.creating = false;
          this.cargarContadores();
        },
        error: (error) => {
          console.error('Error al crear contador:', error);
          this.notify.error(apiErrorMessage(error, 'Error al crear el perfil del contador en customer-service (8082)'));
          this.creating = false;
        },
      });
  }
}
