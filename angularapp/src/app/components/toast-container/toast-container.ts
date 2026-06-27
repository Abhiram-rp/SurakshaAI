import { Component, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, timer } from 'rxjs';
import { Toast, ToastService } from '../../services/toast/toast-service';

interface ActiveToast extends Toast {}

@Component({
  selector: 'app-toast-container',
  imports: [CommonModule],
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.css'
})
export class ToastContainer implements OnDestroy {

  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  toasts: ActiveToast[] = [];

  private subscription: Subscription;

  constructor() {
    this.subscription = this.toastService.toast$.subscribe(toast => {
      this.toasts = [...this.toasts, toast];
      this.cdr.markForCheck();

      timer(4000).subscribe(() => this.dismiss(toast.id));
    });
  }

  dismiss(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}