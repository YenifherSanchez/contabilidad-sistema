import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef); // ✅ Inyectar ChangeDetectorRef

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading = false;
  hide = true;

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const credentials = {
      email: (this.loginForm.value.email as string).trim(),
      password: (this.loginForm.value.password as string).trim(),
    };

    this.authService.login(credentials).subscribe({
      next: (response) => {
        console.log('📥 Respuesta del login:', response);
        this.loading = false;
        this.cdr.detectChanges();

        // ✅ Verificar que el token existe
        if (!response.token) {
          console.error('❌ No se recibió token');
          this.snackBar.open('❌ Error de autenticación', 'Cerrar', { duration: 3000 });
          return;
        }

        // ✅ El token ya se guardó en el AuthService (handleAuthResponse)
        const user = this.authService.getCurrentUser();
        console.log('👤 Usuario obtenido:', user);

        if (!user) {
          console.error('❌ No se pudo obtener el usuario');
          this.snackBar.open('❌ Error al obtener usuario', 'Cerrar', { duration: 3000 });
          return;
        }

        this.snackBar.open('✅ Login exitoso', 'Cerrar', { duration: 3000 });

        const role = user?.rol;
        console.log('🎯 Rol del usuario:', role);

        const routes: Record<string, string[]> = {
          ADMIN: ['/admin', 'dashboard'],
          CONTADOR: ['/contador', 'revision'],
          USUARIO: ['/portal', 'mis-facturas'],
        };
        const target = routes[role ?? ''];
        if (target) {
          this.router.navigate(target);
        } else {
          this.snackBar.open('❌ Rol no reconocido', 'Cerrar', { duration: 3000 });
        }
      },
      error: (err) => {
        console.error('❌ Error en login:', err);
        this.loading = false;
        this.cdr.detectChanges();

        let msg = 'No se pudo iniciar sesión';
        if (err.status === 0) {
          msg = 'No hay conexión con el servidor. Verifica que auth-service esté corriendo en el puerto 8081.';
        } else if (err.status === 401) {
          msg = err.error?.message || 'Usuario o contraseña incorrectos';
        } else if (err.status === 500 || err.status === 502 || err.status === 503) {
          msg =
            'El servicio de autenticación no responde. Inicia auth-service (puerto 8081) y reinicia el frontend (npm start).';
        } else if (err.error?.message) {
          msg = err.error.message;
        } else if (typeof err.error === 'string') {
          msg = err.error;
        }

        this.snackBar.open('❌ ' + msg, 'Cerrar', { duration: 5000 });
      },
    });
  }

  get email() {
    return this.loginForm.get('email');
  }
  get password() {
    return this.loginForm.get('password');
  }
}
