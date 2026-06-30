import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FacturaService } from '../../../../../core/services/factura.service';
import { ClienteService } from '../../../../../core/services/cliente.service';
import { Cliente } from '../../../../../core/models/cliente.interface';
import { apiErrorMessage } from '../../../../../core/utils/http.util';

@Component({
  selector: 'app-generar-factura-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>🧾 Generar Factura</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-container">
        <!-- Cliente -->
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Cliente</mat-label>
          <mat-select formControlName="clienteId">
            <mat-option *ngFor="let cliente of clientes" [value]="cliente.id">
              {{ cliente.razonSocial || cliente.nombre }} - {{ cliente.ruc }}
            </mat-option>
          </mat-select>
          <mat-error *ngIf="form.get('clienteId')?.invalid && form.get('clienteId')?.touched">
            Selecciona un cliente
          </mat-error>
        </mat-form-field>

        <!-- Items de la factura -->
        <div class="items-section">
          <h3>Items</h3>
          <div formArrayName="items">
            <div
              *ngFor="let item of items.controls; let i = index"
              [formGroupName]="i"
              class="item-row"
            >
              <mat-form-field appearance="fill" class="item-descripcion">
                <mat-label>Descripción</mat-label>
                <input matInput formControlName="descripcion" placeholder="Producto o servicio" />
              </mat-form-field>

              <mat-form-field appearance="fill" class="item-cantidad">
                <mat-label>Cantidad</mat-label>
                <input matInput type="number" formControlName="cantidad" min="1" />
              </mat-form-field>

              <mat-form-field appearance="fill" class="item-precio">
                <mat-label>Precio Unitario</mat-label>
                <input
                  matInput
                  type="number"
                  formControlName="precioUnitario"
                  min="0"
                  step="0.01"
                />
              </mat-form-field>

              <button mat-icon-button color="warn" type="button" (click)="eliminarItem(i)">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </div>

          <button mat-raised-button type="button" (click)="agregarItem()">
            <mat-icon>add</mat-icon> Agregar Item
          </button>
        </div>

        <!-- Total -->
        <div class="total-section">
          <strong>Total: S/ {{ total | number: '1.2-2' }}</strong>
        </div>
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
        {{ loading ? 'Generando...' : 'Generar Factura' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .form-container {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 600px;
        max-width: 800px;
      }
      .full-width {
        width: 100%;
      }
      .items-section {
        border: 1px solid #e0e0e0;
        padding: 16px;
        border-radius: 4px;
      }
      .items-section h3 {
        margin-top: 0;
        margin-bottom: 16px;
      }
      .item-row {
        display: flex;
        gap: 16px;
        align-items: center;
        margin-bottom: 8px;
      }
      .item-descripcion {
        flex: 3;
      }
      .item-cantidad {
        flex: 1;
      }
      .item-precio {
        flex: 1;
      }
      .total-section {
        text-align: right;
        font-size: 18px;
        padding: 16px;
        background: #f5f5f5;
        border-radius: 4px;
      }
    `,
  ],
})
export class GenerarFacturaDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private facturaService = inject(FacturaService);
  private clienteService = inject(ClienteService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<GenerarFacturaDialogComponent>);

  clientes: Cliente[] = [];
  loading = false;
  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      clienteId: ['', [Validators.required]],
      items: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.cargarClientes();
    this.agregarItem(); // Agregar un item por defecto
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  get total(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const cantidad = item.get('cantidad')?.value || 0;
      const precio = item.get('precioUnitario')?.value || 0;
      total += cantidad * precio;
    });
    return total;
  }

  cargarClientes(): void {
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data;
      },
      error: (error) => {
        console.error('Error al cargar clientes:', error);
        this.snackBar.open('❌ Error al cargar clientes', 'Cerrar', { duration: 3000 });
      },
    });
  }

  agregarItem(): void {
    const itemGroup = this.fb.group({
      descripcion: ['', [Validators.required]],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      precioUnitario: [0, [Validators.required, Validators.min(0)]],
    });
    this.items.push(itemGroup);
  }

  eliminarItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    } else {
      this.snackBar.open('⚠️ Debe tener al menos un item', 'Cerrar', { duration: 2000 });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('❌ Completa todos los campos requeridos', 'Cerrar', { duration: 3000 });
      return;
    }

    this.loading = true;
    const request = {
      clienteId: this.form.get('clienteId')?.value,
      items: this.items.value,
    };

    this.facturaService.generarFactura(request).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open('✅ Factura generada correctamente', 'Cerrar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al generar factura:', error);
        this.snackBar.open('❌ ' + apiErrorMessage(error, 'Error al generar factura'), 'Cerrar', { duration: 5000 });
      },
    });
  }
}
