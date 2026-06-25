import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject, combineLatest, switchMap } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { PatientFilter } from '../patient-filter/patient-filter';
import { PatientFilterCriteria, Patient } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';


const EMPTY_FILTER: PatientFilterCriteria = {
  searchTerm: '',
  minAge: null,
  maxAge: null
};

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, PatientFilter],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.css'
})
export class PatientList {

  errorMessage = '';

  // Bumping this re-triggers a fresh fetch (used after delete)
  private refresh$ = new BehaviorSubject<void>(undefined);

  // Current filter criteria, updated by the filter bar
  private filterCriteria$ = new BehaviorSubject<PatientFilterCriteria>(EMPTY_FILTER);

  // Pending delete target, surfaced to the template for the confirm modal
  patientPendingDelete$ = new BehaviorSubject<Patient | null>(null);

  // Source list, re-fetched whenever refresh$ emits
  private patients$: Observable<Patient[]> = this.refresh$.pipe(
    switchMap(() => this.patientService.getAllPatients())
  );

  // Final list shown in the template: source list filtered by current criteria
  filteredPatients$: Observable<Patient[]> = combineLatest([
    this.patients$,
    this.filterCriteria$
  ]).pipe(
    map(([patients, criteria]) => this.applyFilter(patients, criteria))
  );

  constructor(
    private patientService: PatientService,
    private router: Router
  ) {}

  onFilterChange(criteria: PatientFilterCriteria): void {
    this.filterCriteria$.next(criteria);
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

  goHome(): void {
    this.router.navigate(['/']);
  }

  goToViewPatient(patient: Patient): void {
  this.router.navigate(['/patients', patient.id, 'view']);
  }

  goToAddPatient(): void {
    this.router.navigate(['/patients/new']);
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
        this.refresh$.next();   // triggers a clean re-fetch via switchMap
      },
      error: (err) => {
        this.errorMessage = 'Failed to delete patient. Please try again.';
        this.patientPendingDelete$.next(null);
        console.error(err);
      }
    });
  }
}