import { Component, OnInit, ChangeDetectorRef, inject, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../../services/patient/patient-service';
import { Patient, Gender, TreatmentPlan } from '../../../models/patient.model';
import { QuadrantDiagram } from '../quadrant-diagram/quadrant-diagram';
import { ToastService } from '../../../services/toast/toast-service';

@Component({
  selector: 'app-patient-form',
  imports: [CommonModule, ReactiveFormsModule, QuadrantDiagram],
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.css'
})
export class PatientForm implements OnInit {

  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private toastService = inject(ToastService);

  showTreatmentPlan = false;

  // When true, this form is embedded in another flow (e.g. the prescription wizard).
  // On success it emits patientSaved instead of navigating away.
  @Input() embedded = false;
  @Output() patientSaved = new EventEmitter<Patient>();
  @Output() cancelled = new EventEmitter<void>();

 patientForm: FormGroup = this.fb.group({
  name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
  age: [null, [Validators.required, Validators.min(0), Validators.max(150)]],
  gender: ['', Validators.required],
  phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{7,15}$/)]],
  allergies: this.fb.array([]),
  medicalHistoryNotes: ['', Validators.maxLength(2000)],
  treatmentPlan: this.fb.control<TreatmentPlan | null>(null)
});

  isEditMode = false;
  patientId: string | null = null;

  isSubmitting = false;
  errorMessage = '';
  fieldErrors: string[] = [];

  genderOptions = Object.values(Gender);

  ngOnInit(): void {
    if (this.embedded) {
      return; // embedded mode is always "add new", never edit
    }

    this.patientId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.patientId;

    if (this.isEditMode && this.patientId) {
      this.loadPatient(this.patientId);
    }
  }

  get allergies(): FormArray {
    return this.patientForm.get('allergies') as FormArray;
  }

  loadPatient(id: string): void {
    this.patientService.getPatientById(id).subscribe({
      next: (patient) => {
        this.patientForm.patchValue({
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
          medicalHistoryNotes: patient.medicalHistoryNotes,
          treatmentPlan: patient.treatmentPlan ?? null
        });

        this.showTreatmentPlan = !!patient.treatmentPlan;

        this.allergies.clear();
        (patient.allergies || []).forEach(allergy =>
          this.allergies.push(this.fb.control(allergy, Validators.required))
        );

        this.errorMessage = '';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load patient details.';
        console.error(err);
        this.cdr.markForCheck();
      }
    });
  }

  addAllergyField(): void {
    this.allergies.push(this.fb.control('', Validators.required));
  }

  removeAllergyField(index: number): void {
    this.allergies.removeAt(index);
  }

  addNewTreatmentPlan(): void {
    this.showTreatmentPlan = true;
    this.patientForm.get('treatmentPlan')?.setValue({});
  }

  onTreatmentPlanChange(plan: TreatmentPlan | null): void {
  this.patientForm.get('treatmentPlan')?.setValue(plan);

      if (plan === null) {
        // Checkbox cleared the plan - collapse back to just the button
        this.showTreatmentPlan = false;
      }
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.fieldErrors = [];

    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting = true;
    this.cdr.markForCheck();

    const formValue = this.patientForm.value;
    const payload: Patient = {
      name: formValue.name,
      age: formValue.age,
      gender: formValue.gender,
      phone: formValue.phone,
      allergies: formValue.allergies.filter((a: string) => !!a?.trim()),
      medicalHistoryNotes: formValue.medicalHistoryNotes || '',
      treatmentPlan: formValue.treatmentPlan
    };

    const request = this.isEditMode && this.patientId
      ? this.patientService.updatePatient(this.patientId, payload)
      : this.patientService.createPatient(payload);

    request.subscribe({
      next: (savedPatient) => {
        this.isSubmitting = false;
        if (this.embedded) {
          this.patientSaved.emit(savedPatient);
        } else {
            this.toastService.showSuccess(
            this.isEditMode ? 'Patient details edited successfully' : 'Patient added successfully'
              );
            this.router.navigate(['/patients']);
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        this.handleSubmitError(err);
        this.toastService.showError(this.errorMessage || 'Failed to save patient');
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
    if (this.embedded) {
      this.cancelled.emit();
    } else {
      this.router.navigate(['/patients']);
    }
  }
}