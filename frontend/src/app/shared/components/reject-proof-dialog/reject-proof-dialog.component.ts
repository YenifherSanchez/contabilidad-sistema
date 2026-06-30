import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface RejectProofDialogData {
  title?: string;
}

@Component({
  selector: 'app-reject-proof-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Rechazar comprobante' }}</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Motivo del rechazo</mat-label>
        <textarea
          #motivoInput
          matInput
          rows="3"
          [formControl]="comentarioCtrl"
          (input)="syncMotivo($event)"
          placeholder="Indica al cliente por qué se rechaza (mín. 3 caracteres)"
        ></textarea>
        <mat-error *ngIf="showError">El motivo es obligatorio (mínimo 3 caracteres)</mat-error>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button type="button" mat-button (click)="dialogRef.close()">Cancelar</button>
      <button type="button" mat-raised-button color="warn" (click)="confirmar()">Rechazar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .full-width {
        width: 100%;
        min-width: 320px;
      }
    `,
  ],
})
export class RejectProofDialogComponent {
  private fb = inject(FormBuilder);
  data = inject<RejectProofDialogData>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  dialogRef = inject(MatDialogRef<RejectProofDialogComponent, string | undefined>);

  @ViewChild('motivoInput') motivoInput?: ElementRef<HTMLTextAreaElement>;

  comentarioCtrl = this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3)]);
  showError = false;

  syncMotivo(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.comentarioCtrl.setValue(value, { emitEvent: false });
    this.showError = false;
  }

  private readMotivo(): string {
    const fromDom = this.motivoInput?.nativeElement?.value;
    if (fromDom != null) {
      return fromDom.trim();
    }
    return (this.comentarioCtrl.value ?? '').trim();
  }

  confirmar(): void {
    const motivo = this.readMotivo();
    if (motivo.length < 3) {
      this.showError = true;
      this.comentarioCtrl.markAsTouched();
      return;
    }
    this.dialogRef.close(motivo);
  }
}
