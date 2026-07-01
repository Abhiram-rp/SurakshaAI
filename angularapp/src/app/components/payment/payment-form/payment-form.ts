import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup,
         ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Patient, TreatmentSpeciality, PaymentMode, PatientFilterCriteria, Payment } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';
import { PaymentService } from '../../../services/payment/payment-service';
import { ToastService } from '../../../services/toast/toast-service';
import { PatientFilter } from '../../Patient/patient-filter/patient-filter';
import { PatientForm } from '../../Patient/patient-form/patient-form';


type WizardStep = 'choice' | 'search-existing' | 'new-patient' | 'record-payment';

@Component({
  selector: 'app-payment-form',
  imports: [CommonModule, ReactiveFormsModule, PatientFilter, PatientForm],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.css'
})
export class PaymentForm {

  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private paymentService = inject(PaymentService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  step: WizardStep = 'choice';
  selectedPatient: Patient | null = null;

  isSubmitting = false;
  errorMessage = '';
  fieldErrors: string[] = [];

  specialityOptions = Object.values(TreatmentSpeciality);
  paymentModeOptions = Object.values(PaymentMode);

  private allPatients$ = this.patientService.getAllPatients();
  private filterCriteria$ = new BehaviorSubject<PatientFilterCriteria>({
    searchTerm: '', treatmentType: ''
  });

  filteredPatients$: Observable<Patient[]> = combineLatest([
    this.allPatients$,
    this.filterCriteria$
  ]).pipe(
    map(([patients, criteria]) => this.applyFilter(patients, criteria))
  );

  paymentForm: FormGroup = this.fb.group({
    treatmentSpeciality: ['', Validators.required],
    paymentMode: ['', Validators.required],
    amountPaid: [null, [Validators.required, this.nonNegativeValidator]],
    balanceAmount: [null, [Validators.required, this.nonNegativeValidator]],
    paymentCleared: [false]
  });

  private nonNegativeValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value === null || control.value === '') return null;
    return Number(control.value) >= 0 ? null : { negative: true };
  }

  constructor() {
    // When paymentCleared is checked, zero out balanceAmount
    this.paymentForm.get('paymentCleared')?.valueChanges.subscribe(cleared => {
      if (cleared) {
        this.paymentForm.get('balanceAmount')?.setValue(0);
        this.paymentForm.get('balanceAmount')?.disable();
      } else {
        this.paymentForm.get('balanceAmount')?.enable();
      }
    });
  }

  // Wizard navigation
  goToChoice(): void { this.step = 'choice'; }
  chooseExisting(): void { this.step = 'search-existing'; }
  chooseNew(): void { this.step = 'new-patient'; }

  onFilterChange(criteria: PatientFilterCriteria): void {
    this.filterCriteria$.next(criteria);
  }

  selectExistingPatient(patient: Patient): void {
    this.selectedPatient = patient;
    this.paymentForm.reset({ paymentCleared: false });
    this.paymentForm.get('balanceAmount')?.enable();
    this.step = 'record-payment';
  }

  onPatientCreated(patient: Patient): void {
    this.selectedPatient = patient;
    this.paymentForm.reset({ paymentCleared: false });
    this.step = 'record-payment';
  }

  onNewPatientCancelled(): void { this.step = 'choice'; }

  changePatient(): void {
    this.selectedPatient = null;
    this.step = 'choice';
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

  submitPayment(): void {
    this.errorMessage = '';
    this.fieldErrors = [];

    if (this.paymentForm.invalid || !this.selectedPatient?.id) {
      this.paymentForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting = true;
    this.cdr.markForCheck();

    const formValue = this.paymentForm.getRawValue(); // getRawValue includes disabled fields

    const payload: Payment = {
      patientId: this.selectedPatient.id,
      treatmentSpeciality: formValue.treatmentSpeciality,
      paymentMode: formValue.paymentMode,
      amountPaid: Number(formValue.amountPaid),
      balanceAmount: Number(formValue.balanceAmount),
      paymentCleared: formValue.paymentCleared
    };

    this.paymentService.recordPayment(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Payment recorded successfully');
        this.router.navigate(['/patients', this.selectedPatient!.id, 'view']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.handleSubmitError(err);
        this.toastService.showError(this.errorMessage || 'Failed to record payment');
        this.cdr.markForCheck();
      }
    });
  }

  private handleSubmitError(err: any): void {
    if (err?.error?.details?.length) {
      this.fieldErrors = err.error.details;
    } else if (err?.error?.message) {
      this.errorMessage = err.error.message;
    } else {
      this.errorMessage = 'Something went wrong. Please try again.';
    }
    console.error(err);
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }

  private applyFilter(patients: Patient[], criteria: PatientFilterCriteria): Patient[] {
    const term = criteria.searchTerm.toLowerCase();
    return patients.filter(patient =>
      !term ||
      patient.name.toLowerCase().includes(term) ||
      patient.phone.includes(term)
    );
  }
}