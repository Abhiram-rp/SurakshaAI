import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { PatientFilter } from '../../Patient/patient-filter/patient-filter';
import { PatientForm } from '../../Patient/patient-form/patient-form';
import { Router } from '@angular/router';
import { PatientService } from '../../../services/patient/patient-service';
import { PrescriptionService } from '../../../services/prescription/prescription-service';
import { Patient, PatientFilterCriteria } from '../../../models/patient.model';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { Prescription } from '../../../models/prescription.model';
import { ToastService } from '../../../services/toast/toast-service';

type WizardStep = 'choice' | 'search-existing' | 'new-patient' | 'write-prescription';

@Component({
  selector: 'app-prescription-form',
  imports: [CommonModule, ReactiveFormsModule, PatientFilter, PatientForm],
  templateUrl: './prescription-form.html',
  styleUrl: './prescription-form.css',
})
export class PrescriptionForm {

  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private prescriptionService = inject(PrescriptionService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  step: WizardStep = 'choice';

  selectedPatient: Patient | null = null;

  // Existing-patient search state
  private allPatients$ = this.patientService.getAllPatients();
  private filterCriteria$ = new BehaviorSubject<PatientFilterCriteria>({
    searchTerm: '', minAge: null, maxAge: null, treatmentType: ''
  });

  filteredPatients$: Observable<Patient[]> = combineLatest([
    this.allPatients$,
    this.filterCriteria$
  ]).pipe(
    map(([patients, criteria]) => this.applyFilter(patients, criteria))
  );

  // Prescription form state
  prescriptionForm: FormGroup = this.fb.group({
    diagnosis: ['', [Validators.required, Validators.maxLength(1000)]],
    advice: ['', Validators.maxLength(1000)],
    followUpDate: ['', this.futureDateValidator],
    medicines: this.fb.array([])
  });

  isSubmitting = false;
  errorMessage = '';
  fieldErrors: string[] = [];
  successMessage = '';

  get medicines(): FormArray {
    return this.prescriptionForm.get('medicines') as FormArray;
  }

  private futureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null; // optional field - empty is valid
    }

    const selected = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selected > today ? null : { notFuture: true };
  }

  goToChoice(): void {
    this.step = 'choice';
  }

  chooseExisting(): void {
    this.step = 'search-existing';
  }

  chooseNew(): void {
    this.step = 'new-patient';
  }

  onFilterChange(criteria: PatientFilterCriteria): void {
    this.filterCriteria$.next(criteria);
  }

  selectExistingPatient(patient: Patient): void {
    this.selectedPatient = patient;
    this.proceedToPrescription();
  }

  onPatientCreated(patient: Patient): void {
    this.selectedPatient = patient;
    this.proceedToPrescription();
  }

  onNewPatientCancelled(): void {
    this.step = 'choice';
  }

  private proceedToPrescription(): void {
    this.medicines.clear();
    this.step = 'write-prescription';
  }

  addMedicineField(): void {
    this.medicines.push(this.fb.group({
      medicineName: ['', Validators.required],
      dosage: ['', Validators.required],
      frequency: ['', Validators.required],
      durationDays: [null, [Validators.required, Validators.min(1)]]
    }));
  }

  removeMedicineField(index: number): void {
    this.medicines.removeAt(index);
  }

  changePatient(): void {
    this.selectedPatient = null;
    this.step = 'choice';
  }

  submitPrescription(): void {
    this.errorMessage = '';
    this.fieldErrors = [];
    this.successMessage = '';

    if (this.prescriptionForm.invalid || !this.selectedPatient?.id) {
      this.prescriptionForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const payload: Prescription = {
      patientId: this.selectedPatient.id,
      diagnosis: this.prescriptionForm.value.diagnosis,
      advice: this.prescriptionForm.value.advice || undefined,
      followUpDate: this.prescriptionForm.value.followUpDate || undefined,
      medicines: this.medicines.value.length > 0 ? this.medicines.value : []
    };

    this.prescriptionService.createPrescription(payload).subscribe({
      next: (savedPrescription) => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Prescription saved successfully');
        this.router.navigate(['/prescriptions',savedPrescription.id,'view']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.handleSubmitError(err);
        this.toastService.showError(this.errorMessage || 'Failed to save prescription');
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

    return patients.filter(patient => {
      const matchesSearch =
        !term ||
        patient.name.toLowerCase().includes(term) ||
        patient.phone.includes(term);

      const matchesMinAge = criteria.minAge === null || patient.age >= criteria.minAge;
      const matchesMaxAge = criteria.maxAge === null || patient.age <= criteria.maxAge;

      return matchesSearch && matchesMinAge && matchesMaxAge;
    });
  }
}
