import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ClienteService } from '../../../../../core/services/cliente.service';
import { Cliente } from '../../../../../core/models/cliente.interface';

@Component({
  selector: 'app-cliente-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.cliente ? 'Editar Cliente' : 'Nuevo Cliente' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-container">
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>RUC</mat-label>
          <input matInput formControlName="ruc" placeholder="20123456789" />
          <mat-error *ngIf="form.get('ruc')?.invalid && form.get('ruc')?.touched">
            RUC es obligatorio
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Razón Social</mat-label>
          <input matInput formControlName="razonSocial" placeholder="Empresa SAC" />
          <mat-error *ngIf="form.get('razonSocial')?.invalid && form.get('razonSocial')?.touched">
            Razón Social es obligatoria
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" placeholder="contacto@empresa.com" type="email" />
          <mat-error *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
            Email válido es obligatorio
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Teléfono</mat-label>
          <input matInput formControlName="telefono" placeholder="987654321" />
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" placeholder="Av. Principal 123" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancelar</button>
      <button
        mat-raised-button
        color="primary"
        (click)="onSave()"
        [disabled]="form.invalid || loading"
      >
        {{ loading ? 'Guardando...' : 'Guardar' }}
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
export class ClienteFormDialogComponent {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<ClienteFormDialogComponent>);

  loading = false;
  form: FormGroup;

  constructor(@Inject(MAT_DIALOG_DATA) public data: { cliente?: Cliente }) {
    this.form = this.fb.group({
      ruc: [data.cliente?.ruc || '', [Validators.required]],
      razonSocial: [data.cliente?.razonSocial || '', [Validators.required]],
      email: [data.cliente?.email || '', [Validators.required, Validators.email]],
      telefono: [data.cliente?.telefono || ''],
      direccion: [data.cliente?.direccion || ''],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.form.invalid) return;

    this.loading = true;
    const clienteData = this.form.value;

    const request = this.data.cliente
      ? this.clienteService.updateCliente(this.data.cliente.id, clienteData)
      : this.clienteService.createCliente(clienteData);

    request.subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Cliente guardado correctamente', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        console.error('Error al guardar cliente:', err);
        this.snackBar.open('❌ Error al guardar cliente', 'Cerrar', { duration: 3000 });
      },
    });
  }
}
