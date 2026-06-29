import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { AuthService } from '../../../../core/services/auth.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { Factura } from '../../../../core/models/factura.interface';

@Component({
  selector: 'app-subir-comprobante',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>📤 Subir Comprobante de Pago</h1>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form-container">
            <!-- Número de Factura -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Número de Factura</mat-label>
              <input matInput formControlName="facturaNumero" placeholder="F001-123" />
              <mat-error
                *ngIf="form.get('facturaNumero')?.invalid && form.get('facturaNumero')?.touched"
              >
                Número de factura es obligatorio
              </mat-error>
            </mat-form-field>

            <!-- Monto -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Monto</mat-label>
              <input matInput type="number" formControlName="monto" step="0.01" />
              <mat-error *ngIf="form.get('monto')?.invalid && form.get('monto')?.touched">
                Monto válido requerido
              </mat-error>
            </mat-form-field>

            <!-- Método de Pago -->
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Método de Pago</mat-label>
              <mat-select formControlName="metodoPago">
                <mat-option value="EFECTIVO">Efectivo</mat-option>
                <mat-option value="TRANSFERENCIA">Transferencia</mat-option>
                <mat-option value="TARJETA">Tarjeta</mat-option>
                <mat-option value="CHEQUE">Cheque</mat-option>
                <mat-option value="OTRO">Otro</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('metodoPago')?.invalid && form.get('metodoPago')?.touched">
                Selecciona un método de pago
              </mat-error>
            </mat-form-field>

            <!-- Archivo -->
            <div class="file-upload">
              <label for="archivo" class="file-label">
                <mat-icon>attach_file</mat-icon>
                {{ archivoSeleccionado || 'Seleccionar archivo (PDF)' }}
              </label>
              <input
                type="file"
                id="archivo"
                accept=".pdf"
                (change)="onFileSelected($event)"
                class="file-input"
              />
              <mat-error *ngIf="!archivo && form.touched">
                Debes seleccionar un archivo PDF
              </mat-error>
            </div>

            <!-- Botón -->
            <button
              mat-raised-button
              color="primary"
              type="submit"
              [disabled]="form.invalid || !archivo || loading"
              class="submit-btn"
            >
              <mat-icon>upload</mat-icon>
              {{ loading ? 'Subiendo...' : 'Subir Comprobante' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .container {
        padding: 20px;
        max-width: 800px;
        margin: 0 auto;
      }
      .form-container {
        display: flex;
        flex-direction: column;
        gap: 20px;
        padding: 20px 0;
      }
      .full-width {
        width: 100%;
      }
      .file-upload {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .file-label {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border: 2px dashed #ccc;
        border-radius: 4px;
        cursor: pointer;
        transition: border-color 0.3s;
      }
      .file-label:hover {
        border-color: #3f51b5;
      }
      .file-label mat-icon {
        color: #666;
      }
      .file-input {
        display: none;
      }
      .submit-btn {
        width: 100%;
        padding: 12px;
      }
      .submit-btn mat-icon {
        margin-right: 8px;
      }
    `,
  ],
})
export class SubirComprobanteComponent {
  private fb = inject(FormBuilder);
  private paymentProofService = inject(PaymentProofService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  archivo: File | null = null;
  archivoSeleccionado: string = '';
  loading = false;

  form: FormGroup = this.fb.group({
    facturaNumero: ['', [Validators.required]],
    monto: ['', [Validators.required, Validators.min(0.01)]],
    metodoPago: ['', [Validators.required]],
  });

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file.type === 'application/pdf') {
        this.archivo = file;
        this.archivoSeleccionado = file.name;
      } else {
        this.snackBar.open('❌ Solo se permiten archivos PDF', 'Cerrar', { duration: 3000 });
        input.value = '';
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid || !this.archivo) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.snackBar.open('❌ Usuario no autenticado', 'Cerrar', { duration: 3000 });
      this.loading = false;
      return;
    }

    const formData = new FormData();
    formData.append('archivo', this.archivo);
    formData.append('facturaNumero', this.form.get('facturaNumero')?.value);
    formData.append('monto', this.form.get('monto')?.value);
    formData.append('metodoPago', this.form.get('metodoPago')?.value);
    formData.append('userId', String(user.userId));

    this.paymentProofService.uploadProof(formData).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Comprobante subido exitosamente', 'Cerrar', { duration: 3000 });
        this.form.reset();
        this.archivo = null;
        this.archivoSeleccionado = '';
      },
      error: (error: any) => {
        this.loading = false;
        console.error('Error al subir comprobante:', error);
        this.snackBar.open('❌ Error al subir comprobante', 'Cerrar', { duration: 3000 });
      },
    });
  }
}
