import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  private snackBar = inject(MatSnackBar);

  success(message: string, duration = 3500): void {
    this.snackBar.open(`✅ ${message}`, 'Cerrar', { duration, panelClass: ['snack-success'] });
  }

  error(message: string, duration = 5000): void {
    this.snackBar.open(`❌ ${message}`, 'Cerrar', { duration, panelClass: ['snack-error'] });
  }

  info(message: string, duration = 3000): void {
    this.snackBar.open(`ℹ️ ${message}`, 'Cerrar', { duration });
  }
}
