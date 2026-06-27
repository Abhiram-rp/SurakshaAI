import { Injectable, Service } from '@angular/core';
import { Subject } from 'rxjs';

export interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
  detail?: string;
}

const QUIRKY_ERROR_MESSAGES = [
  "Yikes — that didn't go as smoothly as a routine cleaning.",
  "Ouch. Something cracked under pressure — and it wasn't a tooth.",
  "Hmm, that hit a nerve. Let's try again.",
  "That one's a cavity in our system, not yours.",
  "Root canal of a bug just happened. We're on it."
];

@Injectable({
  providedIn: 'root'
})
export class ToastService {

    private toastSubject = new Subject<Toast>();
  toast$ = this.toastSubject.asObservable();

  private nextId = 0;

  showSuccess(message: string): void {
    this.toastSubject.next({
      id: this.nextId++,
      type: 'success',
      message
    });
  }

  showError(detail?: string): void {
    const quirky = QUIRKY_ERROR_MESSAGES[Math.floor(Math.random() * QUIRKY_ERROR_MESSAGES.length)];

    this.toastSubject.next({
      id: this.nextId++,
      type: 'error',
      message: quirky,
      detail
    });
  }
}
