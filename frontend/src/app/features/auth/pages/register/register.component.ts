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
    <div class="register-container">
      <mat-card class="register-card">
        <mat-card-header>
          <mat-card-title>📝 Crear Cuenta</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <!-- Email -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" placeholder="ejemplo@correo.com">
              <mat-error *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
                <span *ngIf="registerForm.get('email')?.errors?.['required']">El email es obligatorio</span>
                <span *ngIf="registerForm.get('email')?.errors?.['email']">Ingresa un email válido</span>
              </mat-error>
            </mat-form-field>

            <!-- Password -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Contraseña</mat-label>
              <input matInput type="password" formControlName="password" placeholder="Mínimo 6 caracteres">
              <mat-error *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
                <span *ngIf="registerForm.get('password')?.errors?.['required']">La contraseña es obligatoria</span>
                <span *ngIf="registerForm.get('password')?.errors?.['minlength']">Mínimo 6 caracteres</span>
              </mat-error>
            </mat-form-field>

            <!-- Nombre -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Nombre completo</mat-label>
              <input matInput formControlName="nombre" placeholder="Tu nombre">
              <mat-error *ngIf="registerForm.get('nombre')?.invalid && registerForm.get('nombre')?.touched">
                El nombre es obligatorio
              </mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="loading" class="full-width">
              {{ loading ? 'Registrando...' : 'Registrarse' }}
            </button>
          </form>
        </mat-card-content>
        <mat-card-actions>
          <a routerLink="/login">¿Ya tienes cuenta? Inicia sesión</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: #f5f5f5;
    }
    .register-card {
      width: 100%;
      max-width: 450px;
      padding: 20px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    mat-card-actions {
      text-align: center;
      margin-top: 10px;
    }
    mat-card-actions a {
      color: #3f51b5;
      text-decoration: none;
    }
    mat-card-actions a:hover {
      text-decoration: underline;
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
      next: (response) => {
        this.loading = false;
        console.log('📥 Respuesta del servidor:', response);

        // ✅ Manejar respuesta como texto
        if (typeof response === 'string') {
          this.snackBar.open('✅ ' + response, 'Cerrar', { duration: 3000 });
          this.router.navigate(['/login']);
        } else {
          this.snackBar.open('✅ Registro exitoso', 'Cerrar', { duration: 3000 });
          this.router.navigate(['/login']);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al registrar:', error);

        // ✅ Si el error es 200 pero con texto, es éxito
        if (error.status === 200 && typeof error.error === 'string') {
          this.snackBar.open('✅ ' + error.error, 'Cerrar', { duration: 3000 });
          this.router.navigate(['/login']);
          return;
        }

        const msg = error.error?.message || error.error || 'Error al registrar usuario';
        this.snackBar.open('❌ ' + msg, 'Cerrar', { duration: 3000 });
      }
    });
  }
}
