import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../core/services/auth.service';
import { RegisterRequest } from '../../../../core/models/user.interface';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  template: `
    <div class="register-shell">
      <div class="register-bg" aria-hidden="true"></div>

      <mat-card class="register-card">
        <div class="register-card-header">
          <img src="/logo-contaquipu.png" alt="ContaQuipu" class="header-logo" />
        </div>

        <div class="register-card-body">
          <h2>Crear cuenta</h2>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width pill-field">
              <mat-label>Email</mat-label>
              <mat-icon matPrefix>mail_outline</mat-icon>
              <input matInput type="email" formControlName="email" placeholder="ejemplo@correo.com">
              <mat-error *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
                <span *ngIf="registerForm.get('email')?.errors?.['required']">El email es obligatorio</span>
                <span *ngIf="registerForm.get('email')?.errors?.['email']">Ingresa un email válido</span>
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width pill-field">
              <mat-label>Contraseña</mat-label>
              <mat-icon matPrefix>lock_outline</mat-icon>
              <input matInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres">
              <mat-error *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
                <span *ngIf="registerForm.get('password')?.errors?.['required']">La contraseña es obligatoria</span>
                <span *ngIf="registerForm.get('password')?.errors?.['minlength']">Mínimo 6 caracteres</span>
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width pill-field">
              <mat-label>Nombre completo</mat-label>
              <mat-icon matPrefix>badge_outline</mat-icon>
              <input matInput formControlName="nombre" placeholder="Tu nombre">
              <mat-error *ngIf="registerForm.get('nombre')?.invalid && registerForm.get('nombre')?.touched">
                El nombre es obligatorio
              </mat-error>
            </mat-form-field>

            <button mat-raised-button type="submit" [disabled]="loading" class="full-width main-action">
              {{ loading ? 'Registrando...' : 'Crear cuenta' }}
            </button>
          </form>

          <button mat-button routerLink="/login" class="login-link">Ya tengo cuenta</button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-shell {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 24px;
      overflow: hidden;
    }
    .register-bg {
      position: fixed;
      inset: 0;
      z-index: 0;
      background: url('/logo-contaquipu.png') center center / cover no-repeat;
    }
    .register-bg::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(18, 20, 24, 0.55);
    }
    .register-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 380px;
      padding: 0 !important;
      overflow: hidden;
      border-radius: 24px !important;
      border: none !important;
      box-shadow: 0 18px 50px rgba(0,0,0,0.35) !important;
      background: transparent !important;
    }
    .register-card-header {
      padding: 0;
      height: 210px;
      overflow: hidden;
      background: url('/logo-contaquipu.png') center center / cover no-repeat;
    }
    .header-logo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center center;
      display: block;
    }
    .register-card-body {
      padding: 28px 32px 24px;
      background: rgba(235, 238, 242, 0.94);
      backdrop-filter: blur(12px);
    }
    .register-card-body h2 {
      margin: 0 0 22px;
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a1f2e;
    }
    .full-width { width: 100%; margin-bottom: 14px; }
    :host ::ng-deep .pill-field .mat-mdc-text-field-wrapper {
      border-radius: 999px !important;
      background: rgba(90, 118, 148, 0.14) !important;
    }
    :host ::ng-deep .pill-field .mdc-notched-outline__leading,
    :host ::ng-deep .pill-field .mdc-notched-outline__notch,
    :host ::ng-deep .pill-field .mdc-notched-outline__trailing {
      border-color: rgba(90, 118, 148, 0.22) !important;
    }
    .main-action {
      height: 48px;
      margin-top: 8px;
      border-radius: 10px !important;
      font-weight: 600;
      color: #f5f6f8 !important;
      background: linear-gradient(135deg, #3d5068 0%, #4a6741 100%) !important;
      box-shadow: 0 6px 18px rgba(61,80,104,0.3);
    }
    .login-link {
      display: block;
      width: 100%;
      margin-top: 14px;
      font-size: 0.875rem;
      color: #5a7694 !important;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  registerForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    nombre: ['', [Validators.required]]
  });

  loading = false;

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    const registerData: RegisterRequest = {
      email: this.registerForm.get('email')?.value,
      password: this.registerForm.get('password')?.value,
      nombre: this.registerForm.get('nombre')?.value,
      rol: 'USUARIO' as 'USUARIO'
    };

    console.log('📤 Registrando usuario:', registerData);

    this.authService.register(registerData).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Registro exitoso. Inicia sesión con tu email.', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al registrar:', error);
        const msg = error.error?.message || error.error || 'Error al registrar usuario';
        this.snackBar.open('❌ ' + msg, 'Cerrar', { duration: 3000 });
      },
    });
  }
}
