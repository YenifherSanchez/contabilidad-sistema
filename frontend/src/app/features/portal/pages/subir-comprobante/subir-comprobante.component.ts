import { Component, inject, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarComponent } from '../../../../shared/components/navbar/navbar';
import { PaymentProofService } from '../../../../core/services/payment-proof.service';
import { FacturaService } from '../../../../core/services/factura.service';
import { Factura } from '../../../../core/models/factura.interface';
import { NotifyService } from '../../../../shared/services/notify.service';
import { apiErrorMessage } from '../../../../core/utils/http.util';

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
    MatProgressSpinnerModule,
    NavbarComponent,
  ],
  template: `
    <app-navbar></app-navbar>
    <div class="container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <h1>Subir comprobante de pago</h1>
            <p>Selecciona la factura y adjunta el PDF del comprobante para revisión del contador.</p>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="loadingFacturas" class="loading-spinner">
            <mat-spinner diameter="36"></mat-spinner>
            <span>Cargando facturas...</span>
          </div>

          <form *ngIf="!loadingFacturas" [formGroup]="form" (ngSubmit)="onSubmit()" class="form-container">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Factura</mat-label>
              <mat-select formControlName="facturaId" (selectionChange)="onFacturaSelected($event.value)">
                <mat-option *ngFor="let f of facturasPendientes" [value]="f.id">
                  {{ f.numeroFactura }} — S/ {{ f.total | number: '1.2-2' }} ({{ f.estado }})
                </mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('facturaId')?.invalid && form.get('facturaId')?.touched">
                Selecciona una factura
              </mat-error>
            </mat-form-field>

            <div *ngIf="facturasPendientes.length === 0" class="info-box">
              <mat-icon>info</mat-icon>
              No tienes facturas pendientes. Las facturas pagadas ya no admiten comprobantes.
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Número de factura</mat-label>
              <input matInput formControlName="facturaNumero" readonly />
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Monto</mat-label>
              <input matInput type="number" formControlName="monto" step="0.01" readonly />
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Método de pago</mat-label>
              <mat-select formControlName="metodoPago" (selectionChange)="onMetodoPagoChange($event.value)">
                <mat-option value="EFECTIVO">Efectivo</mat-option>
                <mat-option value="TRANSFERENCIA">Transferencia</mat-option>
                <mat-option value="TARJETA">Tarjeta</mat-option>
                <mat-option value="CHEQUE">Cheque</mat-option>
                <mat-option value="OTRO">Otro</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="file-upload">
              <input
                #fileInput
                type="file"
                id="archivo"
                accept=".pdf,application/pdf"
                (change)="onFileSelected($event)"
              />
              <button mat-stroked-button type="button" class="file-btn" (click)="fileInput.click()">
                <mat-icon>attach_file</mat-icon>
                {{ archivoSeleccionado || 'Seleccionar archivo PDF' }}
              </button>
              <span *ngIf="archivo" class="file-name">{{ archivo.name }} ({{ fileSizeKb }} KB)</span>
            </div>

            <div *ngIf="previewUrl" class="preview-box">
              <div class="preview-header">
                <span>Vista previa del PDF</span>
                <button mat-icon-button type="button" (click)="clearFile()" aria-label="Quitar archivo">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
              <iframe [src]="previewUrl" title="Vista previa PDF" class="pdf-preview"></iframe>
            </div>

            <button
              mat-raised-button
              color="primary"
              type="submit"
              [disabled]="form.invalid || !archivo || loading || facturasPendientes.length === 0"
              class="submit-btn"
            >
              <mat-icon>upload</mat-icon>
              {{ loading ? 'Subiendo...' : 'Subir comprobante' }}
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
      h1 {
        margin: 0 0 8px;
      }
      mat-card-title p {
        margin: 0;
        color: #64748b;
        font-weight: 400;
        font-size: 0.95rem;
      }
      .form-container {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 20px 0;
      }
      .full-width {
        width: 100%;
      }
      .info-box {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        background: #eff6ff;
        border-radius: 8px;
        color: #1e40af;
        font-size: 0.9rem;
      }
      .file-upload {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .file-upload input[type='file'] {
        display: none;
      }
      .file-btn {
        width: 100%;
        justify-content: flex-start;
        padding: 12px 16px;
        border-style: dashed;
      }
      .file-name {
        font-size: 0.85rem;
        color: #475569;
      }
      .preview-box {
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        overflow: hidden;
        background: #f8fafc;
      }
      .preview-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 12px;
        background: #f1f5f9;
        font-size: 0.85rem;
        font-weight: 600;
        color: #475569;
      }
      .pdf-preview {
        width: 100%;
        height: 420px;
        border: none;
        background: white;
      }
      .submit-btn {
        width: 100%;
        padding: 12px;
      }
      .submit-btn mat-icon {
        margin-right: 8px;
      }
      .loading-spinner {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 24px 0;
        color: #64748b;
      }
    `,
  ],
})
export class SubirComprobanteComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private paymentProofService = inject(PaymentProofService);
  private facturaService = inject(FacturaService);
  private notify = inject(NotifyService);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);

  facturas: Factura[] = [];
  archivo: File | null = null;
  archivoSeleccionado = '';
  previewUrl: SafeResourceUrl | null = null;
  private blobUrl: string | null = null;
  loading = false;
  loadingFacturas = true;

  form: FormGroup = this.fb.group({
    facturaId: [null, [Validators.required]],
    facturaNumero: ['', [Validators.required]],
    monto: ['', [Validators.required, Validators.min(0.01)]],
    metodoPago: ['TRANSFERENCIA', [Validators.required]],
  });

  get facturasPendientes(): Factura[] {
    return this.facturas.filter((f) => f.estado !== 'PAGADA');
  }

  get fileSizeKb(): string {
    if (!this.archivo) return '0';
    return (this.archivo.size / 1024).toFixed(1);
  }

  ngOnInit(): void {
    this.cargarFacturas();
    this.route.queryParamMap.subscribe((params) => {
      const facturaId = params.get('facturaId');
      if (facturaId) {
        this.form.patchValue({ facturaId: Number(facturaId) });
        this.onFacturaSelected(Number(facturaId));
      }
    });
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  cargarFacturas(): void {
    this.loadingFacturas = true;
    this.facturaService.getMisFacturas().subscribe({
      next: (data) => {
        this.facturas = Array.isArray(data) ? data : [];
        this.loadingFacturas = false;
        const queryId = this.route.snapshot.queryParamMap.get('facturaId');
        if (queryId) {
          this.onFacturaSelected(Number(queryId));
        }
      },
      error: (err) => {
        this.facturas = [];
        this.loadingFacturas = false;
        this.notify.error(apiErrorMessage(err, 'No se pudieron cargar tus facturas'));
      },
    });
  }

  onFacturaSelected(facturaId: number): void {
    const factura = this.facturas.find((f) => f.id === facturaId);
    if (factura) {
      const metodoActual = this.form.get('metodoPago')?.value ?? 'TRANSFERENCIA';
      this.form.patchValue({
        facturaId: factura.id,
        facturaNumero: factura.numeroFactura,
        monto: factura.total,
        metodoPago: metodoActual,
      });
    }
  }

  onMetodoPagoChange(value: string): void {
    this.form.get('metodoPago')?.setValue(value);
    this.cdr.detectChanges();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) {
      return;
    }
    const file = input.files[0];
    const isPdf =
      file.type === 'application/pdf' ||
      file.type === '' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      this.notify.error('Solo se permiten archivos PDF');
      input.value = '';
      this.clearFile();
      return;
    }
    this.archivo = file;
    this.archivoSeleccionado = file.name;
    this.revokePreview();
    this.blobUrl = URL.createObjectURL(file);
    this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);
  }

  clearFile(): void {
    this.archivo = null;
    this.archivoSeleccionado = '';
    this.revokePreview();
    const input = document.getElementById('archivo') as HTMLInputElement | null;
    if (input) input.value = '';
  }

  private revokePreview(): void {
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }
    this.previewUrl = null;
  }

  onSubmit(): void {
    if (this.form.invalid || !this.archivo) {
      this.form.markAllAsTouched();
      return;
    }

    const facturaId = this.form.get('facturaId')?.value;
    if (!facturaId) {
      this.notify.error('Selecciona una factura');
      return;
    }

    this.loading = true;
    const metodoPago = this.form.get('metodoPago')?.value ?? 'TRANSFERENCIA';
    const formData = new FormData();
    formData.append('archivo', this.archivo, this.archivo.name);
    formData.append('facturaId', String(facturaId));
    formData.append('metodoPago', String(metodoPago));

    this.paymentProofService.uploadProofPortal(formData).subscribe({
      next: () => {
        this.loading = false;
        this.notify.success('Comprobante enviado. El contador lo revisará pronto.');
        this.clearFile();
        this.form.patchValue({ metodoPago: 'TRANSFERENCIA' });
        this.router.navigate(['/portal/mis-comprobantes']);
      },
      error: (error: unknown) => {
        this.loading = false;
        console.error('Error al subir comprobante:', error);
        this.notify.error(apiErrorMessage(error, 'Error al subir comprobante. Verifica que payment-proof-service (8087) esté activo.'));
      },
    });
  }
}
