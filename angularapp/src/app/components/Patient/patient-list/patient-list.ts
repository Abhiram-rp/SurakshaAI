import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, combineLatest, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';
import { PatientFilter } from '../patient-filter/patient-filter';
import { PatientFilterCriteria, Patient } from '../../../models/patient.model';
import { Prescription } from '../../../models/prescription.model';
import { PatientService } from '../../../services/patient/patient-service';
import { PrescriptionService } from '../../../services/prescription/prescription-service';
import { ToastService } from '../../../services/toast/toast-service';

const EMPTY_FILTER: PatientFilterCriteria = {
  searchTerm: '',
  minAge: null,
  maxAge: null,
  treatmentType: ''
};

@Component({
  selector: 'app-patient-list',
  imports: [CommonModule, PatientFilter],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.css'
})
export class PatientList {

  private patientService = inject(PatientService);
  private prescriptionService = inject(PrescriptionService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  errorMessage = '';

  private refresh$ = new BehaviorSubject<void>(undefined);
  private filterCriteria$ = new BehaviorSubject<PatientFilterCriteria>(EMPTY_FILTER);

  patientPendingDelete$ = new BehaviorSubject<Patient | null>(null);

  private patients$: Observable<Patient[]> = this.refresh$.pipe(
    switchMap(() => this.patientService.getAllPatients())
  );

  // Map of patientId -> list of diagnoses across all their prescriptions
  private diagnosesByPatient$: Observable<Map<string, string[]>> = this.refresh$.pipe(
  switchMap(() => this.prescriptionService.getAllPrescriptions()),
    map((prescriptions: Prescription[]) => {
      const map = new Map<string, string[]>();
      for (const rx of prescriptions) {
        if (!rx.diagnosis) {
          continue; // skip prescriptions with no diagnosis recorded
        }
        const existing = map.get(rx.patientId) ?? [];
        existing.push(rx.diagnosis);
        map.set(rx.patientId, existing);
      }
      return map;
    })
  );

  filteredPatients$: Observable<Patient[]> = combineLatest([
    this.patients$,
    this.diagnosesByPatient$,
    this.filterCriteria$
  ]).pipe(
    map(([patients, diagnosesByPatient, criteria]) =>
      this.applyFilter(patients, diagnosesByPatient, criteria)
    )
  );

  onFilterChange(criteria: PatientFilterCriteria): void {
    this.filterCriteria$.next(criteria);
  }

  private applyFilter(
    patients: Patient[],
    diagnosesByPatient: Map<string, string[]>,
    criteria: PatientFilterCriteria
  ): Patient[] {
    const term = criteria.searchTerm.toLowerCase();
    const treatmentTerm = criteria.treatmentType.toLowerCase();

    return patients.filter(patient => {
      const matchesSearch =
        !term ||
        patient.name.toLowerCase().includes(term) ||
        patient.phone.includes(term);

      const matchesMinAge = criteria.minAge === null || patient.age >= criteria.minAge;
      const matchesMaxAge = criteria.maxAge === null || patient.age <= criteria.maxAge;

      const patientDiagnoses = (patient.id && diagnosesByPatient.get(patient.id)) || [];
      const matchesTreatment =
        !treatmentTerm ||
        patientDiagnoses.some(diagnosis => diagnosis.toLowerCase().includes(treatmentTerm));

      return matchesSearch && matchesMinAge && matchesMaxAge && matchesTreatment;
    });
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  goToAddPatient(): void {
    this.router.navigate(['/patients/new']);
  }

  goToViewPatient(patient: Patient): void {
    this.router.navigate(['/patients', patient.id, 'view']);
  }

  goToEditPatient(patient: Patient): void {
    this.router.navigate(['/patients', patient.id, 'edit']);
  }

  confirmDelete(patient: Patient): void {
    this.patientPendingDelete$.next(patient);
  }

  cancelDelete(): void {
    this.patientPendingDelete$.next(null);
  }

  deletePatient(): void {
    const target = this.patientPendingDelete$.value;
    if (!target?.id) {
      return;
    }

    this.patientService.deletePatient(target.id).subscribe({
      next: () => {
        this.patientPendingDelete$.next(null);
        this.refresh$.next();
        this.toastService.showSuccess('Patient deleted successfully');
      },
      error: (err) => {
        this.errorMessage = 'Failed to delete patient. Please try again.';
        this.patientPendingDelete$.next(null);
        this.toastService.showError('Failed to delete patient');
        console.error(err);
      }
    });
  }
}