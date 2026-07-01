import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormArray, FormBuilder, FormGroup,
         ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Patient, AdvisedInvestigation, PatientFilterCriteria, QuadrantNotes, RecordOfVisit } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';
import { RecordOfVisitService } from '../../../services/record-of-visit/record-of-vist-service';
import { PatientFilter } from '../../Patient/patient-filter/patient-filter';
import { PatientForm } from '../../Patient/patient-form/patient-form';
import { QuadrantDiagram } from '../../Patient/quadrant-diagram/quadrant-diagram';
import { ToastService } from '../../../services/toast/toast-service';


type WizardStep = 'choice' | 'search-existing' | 'new-patient' | 'write-record';

@Component({
  selector: 'app-record-of-visit-form',
  imports: [CommonModule, ReactiveFormsModule, PatientFilter, PatientForm, QuadrantDiagram],
  templateUrl: './record-of-visit-form.html',
  styleUrl: './record-of-visit-form.css'
})
export class RecordOfVisitForm {

  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private recordOfVisitService = inject(RecordOfVisitService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private toastService = inject(ToastService);

  step: WizardStep = 'choice';
  selectedPatient: Patient | null = null;

  isSubmitting = false;
  errorMessage = '';
  fieldErrors: string[] = [];

  // Multi-select investigation options
  investigationOptions = Object.values(AdvisedInvestigation);
  selectedInvestigations: AdvisedInvestigation[] = [];

  // Quadrant visibility flags
  showFindings = false;
  showTreatmentPlan = false;

  // Existing patient search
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

  recordForm: FormGroup = this.fb.group({
    chiefComplaint: ['', [Validators.required, Validators.maxLength(1000)]],
    findings: this.fb.control<QuadrantNotes | null>(null),
    medicalHistory: ['', Validators.maxLength(1000)],
    diagnosis: ['', [Validators.required, Validators.maxLength(1000)]],
    treatmentPlan: this.fb.control<QuadrantNotes | null>(null),
    advice: ['', Validators.maxLength(1000)],
    treatmentType: ['', [Validators.required, Validators.maxLength(200)]],
    followUpDate: ['', this.futureDateValidator],
    medicines: this.fb.array([])
  });

  private futureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const selected = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected > today ? null : { notFuture: true };
  }

  get medicines(): FormArray {
    return this.recordForm.get('medicines') as FormArray;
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
    this.proceedToRecord();
  }

  onPatientCreated(patient: Patient): void {
    this.selectedPatient = patient;
    this.proceedToRecord();
  }

  onNewPatientCancelled(): void { this.step = 'choice'; }

  private proceedToRecord(): void {
    this.recordForm.reset();
    this.medicines.clear();
    this.selectedInvestigations = [];
    this.showFindings = false;
    this.showTreatmentPlan = false;
    this.step = 'write-record';
  }

  changePatient(): void {
    this.selectedPatient = null;
    this.step = 'choice';
  }

  // Quadrant diagram handlers
  addFindings(): void {
    this.showFindings = true;
    this.recordForm.get('findings')?.setValue({});
  }

  onFindingsChange(value: QuadrantNotes | null): void {
    this.recordForm.get('findings')?.setValue(value);
    if (value === null) this.showFindings = false;
  }

  addTreatmentPlan(): void {
    this.showTreatmentPlan = true;
    this.recordForm.get('treatmentPlan')?.setValue({});
  }

  onTreatmentPlanChange(value: QuadrantNotes | null): void {
    this.recordForm.get('treatmentPlan')?.setValue(value);
    if (value === null) this.showTreatmentPlan = false;
  }

  // Investigations multi-select
  isInvestigationSelected(option: AdvisedInvestigation): boolean {
    return this.selectedInvestigations.includes(option);
  }

  toggleInvestigation(option: AdvisedInvestigation): void {
    if (option === AdvisedInvestigation.NONE) {
      // Selecting None clears all others
      this.selectedInvestigations = [AdvisedInvestigation.NONE];
      return;
    }

    // Selecting any other option removes None if present
    const withoutNone = this.selectedInvestigations.filter(i => i !== AdvisedInvestigation.NONE);

    if (withoutNone.includes(option)) {
      this.selectedInvestigations = withoutNone.filter(i => i !== option);
    } else {
      this.selectedInvestigations = [...withoutNone, option];
    }
  }

  formatInvestigationLabel(option: AdvisedInvestigation): string {
  const labels: Record<AdvisedInvestigation, string> = {
    [AdvisedInvestigation.CBCT]: 'CBCT',
    [AdvisedInvestigation.FBS]: 'FBS',
    [AdvisedInvestigation.PPBS]: 'PPBS',
    [AdvisedInvestigation.OPG]: 'OPG',
    [AdvisedInvestigation.NONE]: 'None'
  };
  return labels[option];
}

  // Medicines
  addMedicineField(): void {
    this.medicines.push(this.fb.group({
      medicineName: ['', Validators.required],
      dosage: [''],
      frequency: ['', Validators.required],
      durationDays: [null, [Validators.required, Validators.min(1)]]
    }));
  }

  removeMedicineField(index: number): void {
    this.medicines.removeAt(index);
  }

  // Submit
  submitRecord(): void {
    this.errorMessage = '';
    this.fieldErrors = [];

    if (this.recordForm.invalid || !this.selectedPatient?.id) {
      this.recordForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting = true;
    this.cdr.markForCheck();

    const formValue = this.recordForm.value;

    const payload: RecordOfVisit = {
      patientId: this.selectedPatient.id,
      chiefComplaint: formValue.chiefComplaint,
      findings: formValue.findings || undefined,
      medicalHistory: formValue.medicalHistory || undefined,
      diagnosis: formValue.diagnosis,
      treatmentPlan: formValue.treatmentPlan || undefined,
      advice: formValue.advice || undefined,
      advisedInvestigations: this.selectedInvestigations.length > 0
        ? this.selectedInvestigations : undefined,
      treatmentType: formValue.treatmentType,
      medicines: this.medicines.value.length > 0 ? this.medicines.value : undefined,
      followUpDate: formValue.followUpDate || undefined
    };

    this.recordOfVisitService.createRecordOfVisit(payload).subscribe({
      next: (savedRecord) => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Visit recorded successfully');
        this.router.navigate(['/records-of-visit', savedRecord.id, 'view']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.handleSubmitError(err);
        this.toastService.showError(this.errorMessage || 'Failed to save record of visit');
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
      const matchesSearch = !term ||
        patient.name.toLowerCase().includes(term) ||
        patient.phone.includes(term);
      return matchesSearch;
    });
  }
}