import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import { Patient, Payment, TreatmentSpeciality, PaymentMode } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';
import { PaymentService } from '../../../services/payment/payment-service';
import { ToastService } from '../../../services/toast/toast-service';


@Component({
  selector: 'app-payment-history',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './payment-history.html',
  styleUrl: './payment-history.css'
})
export class PaymentHistory {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);
  private paymentService = inject(PaymentService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  patientId: string = this.route.snapshot.paramMap.get('id') ?? '';

  patient$: Observable<Patient> = this.patientService.getPatientById(this.patientId);

  private refresh$ = new BehaviorSubject<void>(undefined);

  payments$: Observable<Payment[]> = this.refresh$.pipe(
    switchMap(() => this.paymentService.getPaymentsByPatientId(this.patientId))
  );

  editingPaymentId: string | null = null;
  isSaving = false;
  editForm: FormGroup = this.fb.group({
    treatmentSpeciality: ['', Validators.required],
    paymentMode: ['', Validators.required],
    amountPaid: [null, [Validators.required, this.nonNegativeValidator]],
    balanceAmount: [null, [Validators.required, this.nonNegativeValidator]],
    paymentCleared: [false]
  });

  specialityOptions = Object.values(TreatmentSpeciality);
  paymentModeOptions = Object.values(PaymentMode);

  private nonNegativeValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value === null || control.value === '') return null;
    return Number(control.value) >= 0 ? null : { negative: true };
  }

  constructor() {
    this.editForm.get('paymentCleared')?.valueChanges.subscribe(cleared => {
      if (cleared) {
        this.editForm.get('balanceAmount')?.setValue(0);
        this.editForm.get('balanceAmount')?.disable();
      } else {
        this.editForm.get('balanceAmount')?.enable();
      }
    });
  }

  startEdit(payment: Payment): void {
    this.editingPaymentId = payment.id ?? null;
    this.editForm.reset();
    this.editForm.get('balanceAmount')?.enable();
    this.editForm.patchValue({
      treatmentSpeciality: payment.treatmentSpeciality,
      paymentMode: payment.paymentMode,
      amountPaid: payment.amountPaid,
      balanceAmount: payment.balanceAmount,
      paymentCleared: payment.paymentCleared
    });

    if (payment.paymentCleared) {
      this.editForm.get('balanceAmount')?.disable();
    }
  }

  cancelEdit(): void {
    this.editingPaymentId = null;
    this.editForm.reset();
  }

  saveEdit(payment: Payment): void {
    if (this.editForm.invalid || !payment.id) {
      this.editForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSaving = true;

    const formValue = this.editForm.getRawValue();
    const payload: Payment = {
      patientId: this.patientId,
      treatmentSpeciality: formValue.treatmentSpeciality,
      paymentMode: formValue.paymentMode,
      amountPaid: Number(formValue.amountPaid),
      balanceAmount: Number(formValue.balanceAmount),
      paymentCleared: formValue.paymentCleared
    };

    this.paymentService.updatePayment(payment.id, payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.editingPaymentId = null;
        this.toastService.showSuccess('Payment updated successfully');
        this.refresh$.next();
      },
      error: (err) => {
        this.isSaving = false;
        this.toastService.showError('Failed to update payment');
        console.error(err);
        this.cdr.markForCheck();
      }
    });
  }

  formatSpeciality(value: string): string {
    return value.replace(/_/g, ' ');
  }

  formatSpecialityLabel(value: TreatmentSpeciality): string {
    const labels: Record<TreatmentSpeciality, string> = {
      [TreatmentSpeciality.ORTHODONTICS]: 'Orthodontics',
      [TreatmentSpeciality.ENDODONTICS]: 'Endodontics',
      [TreatmentSpeciality.PERIODONTICS]: 'Periodontics',
      [TreatmentSpeciality.ORAL_AND_MAXILLOFACIAL_SURGERY]: 'Oral & Maxillofacial Surgery',
      [TreatmentSpeciality.PEDODONTICS]: 'Pedodontics',
      [TreatmentSpeciality.ORAL_MEDICINE_AND_RADIOLOGY]: 'Oral Medicine & Radiology',
      [TreatmentSpeciality.GENERAL]: 'General'
    };
    return labels[value];
  }

  goBack(): void {
    this.router.navigate(['/patients', this.patientId, 'view']);
  }
}