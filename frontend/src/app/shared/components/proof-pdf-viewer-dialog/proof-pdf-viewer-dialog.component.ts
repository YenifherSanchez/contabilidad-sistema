import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export interface ProofPdfViewerData {
  titulo: string;
  blob: Blob;
}

@Component({
  selector: 'app-proof-pdf-viewer-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>picture_as_pdf</mat-icon>
      Comprobante — {{ data.titulo }}
    </h2>
    <mat-dialog-content>
      <iframe *ngIf="pdfUrl" [src]="pdfUrl" title="Comprobante PDF" class="pdf-frame"></iframe>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="descargar()">
        <mat-icon>download</mat-icon>
        Descargar
      </button>
      <button mat-raised-button color="primary" (click)="cerrar()">Cerrar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
      }
      mat-dialog-content {
        padding: 0 24px 12px;
        max-height: 75vh;
      }
      .pdf-frame {
        width: 100%;
        height: 70vh;
        min-height: 420px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        background: #f8fafc;
      }
      mat-dialog-actions button mat-icon {
        margin-right: 4px;
      }
    `,
  ],
})
export class ProofPdfViewerDialogComponent implements OnDestroy {
  data = inject<ProofPdfViewerData>(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<ProofPdfViewerDialogComponent>);
  private sanitizer = inject(DomSanitizer);

  pdfUrl: SafeResourceUrl | null = null;
  private blobUrl: string | null = null;

  constructor() {
    this.blobUrl = URL.createObjectURL(this.data.blob);
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.blobUrl);
  }

  ngOnDestroy(): void {
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
    }
  }

  descargar(): void {
    const a = document.createElement('a');
    a.href = this.blobUrl!;
    a.download = `comprobante_${this.data.titulo.replace(/\s+/g, '_')}.pdf`;
    a.click();
  }

  cerrar(): void {
    this.dialogRef.close();
  }
}
