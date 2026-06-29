import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CobroService } from '../../../../../core/services/cobro.service';
import { FacturaService } from '../../../../../core/services/factura.service';
import { Factura } from '../../../../../core/models/factura.interface';

@Component({
  selector: 'app-registrar-cobro-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  template: `
    <h2 mat-dialog-title>💰 Registrar Cobro</h2>
    <mat-dialog-content>
      <form [formGroup]="cobroForm" class="form-container">
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Factura</mat-label>
          <mat-select formControlName="facturaId">
            <mat-option *ngFor="let factura of facturasPendientes" [value]="factura.id">
              {{ factura.numeroFactura }} - S/ {{ factura.total | number: '1.2-2' }}
            </mat-option>
          </mat-select>
          <mat-error
            *ngIf="cobroForm.get('facturaId')?.invalid && cobroForm.get('facturaId')?.touched"
          >
            Selecciona una factura
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Monto</mat-label>
          <input matInput type="number" formControlName="monto" step="0.01" />
          <mat-error *ngIf="cobroForm.get('monto')?.invalid && cobroForm.get('monto')?.touched">
            Monto válido requerido
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Fecha de Cobro</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="fechaCobro" />
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Método de Pago</mat-label>
          <mat-select formControlName="metodoPago">
            <mat-option value="EFECTIVO">Efectivo</mat-option>
            <mat-option value="TRANSFERENCIA">Transferencia</mat-option>
            <mat-option value="TARJETA">Tarjeta</mat-option>
            <mat-option value="CHEQUE">Cheque</mat-option>
            <mat-option value="OTRO">Otro</mat-option>
          </mat-select>
          <mat-error
            *ngIf="cobroForm.get('metodoPago')?.invalid && cobroForm.get('metodoPago')?.touched"
          >
            Selecciona un método de pago
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Referencia (opcional)</mat-label>
          <input
            matInput
            formControlName="referencia"
            placeholder="N° de operación, cheque, etc."
          />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancelar</button>
      <button
        mat-raised-button
        color="primary"
        (click)="onSave()"
        [disabled]="cobroForm.invalid || loading"
      >
        {{ loading ? 'Registrando...' : 'Registrar Cobro' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .form-container {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 400px;
      }
      .full-width {
        width: 100%;
      }
    `,
  ],
})
export class RegistrarCobroDialogComponent {
  private fb = inject(FormBuilder);
  private cobroService = inject(CobroService);
  private facturaService = inject(FacturaService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<RegistrarCobroDialogComponent>);

  facturasPendientes: Factura[] = [];
  loading = false;

  cobroForm: FormGroup = this.fb.group({
    facturaId: ['', [Validators.required]],
    monto: ['', [Validators.required, Validators.min(0.01)]],
    fechaCobro: [new Date(), [Validators.required]],
    metodoPago: ['', [Validators.required]],
    referencia: [''],
  });

  constructor() {
    this.cargarFacturasPendientes();
  }

  cargarFacturasPendientes(): void {
    this.facturaService.getFacturas().subscribe({
      next: (data) => {
        this.facturasPendientes = data.filter((f) => f.estado === 'PENDIENTE');
        if (this.facturasPendientes.length === 0) {
          this.snackBar.open('⚠️ No hay facturas pendientes', 'Cerrar', { duration: 3000 });
        }
      },
      error: (error) => {
        console.error('Error al cargar facturas pendientes:', error);
        this.snackBar.open('❌ Error al cargar facturas', 'Cerrar', { duration: 3000 });
      },
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.cobroForm.invalid) {
      this.cobroForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const request = {
      facturaId: this.cobroForm.get('facturaId')?.value,
      monto: this.cobroForm.get('monto')?.value,
      fechaCobro: this.cobroForm.get('fechaCobro')?.value.toISOString().split('T')[0],
      metodoPago: this.cobroForm.get('metodoPago')?.value,
      referencia: this.cobroForm.get('referencia')?.value || undefined
    };

    this.cobroService.registrarCobro(request).subscribe({
      next: (response) => {
        console.log('✅ Respuesta del servidor:', response);
        this.loading = false;
        this.snackBar.open('✅ Cobro registrado correctamente', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error al registrar cobro:', error);

        // ✅ Si el error es 200 pero falla, mostrar mensaje de éxito
        if (error.status === 200 && error.error) {
          try {
            const parsed = typeof error.error === 'string' ? JSON.parse(error.error) : error.error;
            if (parsed.mensaje) {
              this.snackBar.open('✅ ' + parsed.mensaje, 'Cerrar', { duration: 3000 });
              this.dialogRef.close(true);
              return;
            }
          } catch (e) {}
        }

        this.snackBar.open('❌ Error al registrar cobro', 'Cerrar', { duration: 3000 });
      }
    });
  }
}
