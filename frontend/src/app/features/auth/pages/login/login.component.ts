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

    console.log('📤 Enviando credenciales:', this.loginForm.value);

    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe({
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

        if (role === 'ADMIN') {
          console.log('👉 Redirigiendo a /admin/clientes');
          window.location.href = '/admin/clientes';
        } else if (role === 'CONTADOR') {
          console.log('👉 Redirigiendo a /contador/revision');
          window.location.href = '/contador/revision';
        } else if (role === 'USUARIO') {
          console.log('👉 Redirigiendo a /portal/perfil');
          window.location.href = '/portal/perfil';
        } else {
          console.log('⚠️ Rol no reconocido:', role);
          window.location.href = '/login';
        }
      },
      error: (err) => {
        console.error('❌ Error en login:', err);
        this.loading = false;
        this.cdr.detectChanges();

        let msg = 'Credenciales incorrectas';
        if (err.error?.message) {
          msg = err.error.message;
        } else if (err.status === 401) {
          msg = 'Usuario o contraseña incorrectos';
        } else if (err.status === 0) {
          msg = 'Error de conexión con el servidor';
        }

        this.snackBar.open('❌ ' + msg, 'Cerrar', { duration: 3000 });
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
