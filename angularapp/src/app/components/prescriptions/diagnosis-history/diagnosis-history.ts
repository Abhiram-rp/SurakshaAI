import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../../services/patient/patient-service';
import { PrescriptionService } from '../../../services/prescription/prescription-service';
import { Observable, map } from 'rxjs';
import { Patient } from '../../../models/patient.model';
import { Prescription } from '../../../models/prescription.model';

interface DiagnosisEntry {
  diagnosis: string;
  date: string | undefined;
}

@Component({
  selector: 'app-diagnosis-history',
  imports: [CommonModule],
  templateUrl: './diagnosis-history.html',
  styleUrl: './diagnosis-history.css',
})
export class DiagnosisHistory {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);
  private prescriptionService = inject(PrescriptionService);

  patientId: string = this.route.snapshot.paramMap.get('id') ?? '';

  patient$: Observable<Patient> = this.patientService.getPatientById(this.patientId);

  diagnosisEntries$: Observable<DiagnosisEntry[]> = this.prescriptionService
    .getPrescriptionsByPatientId(this.patientId)
    .pipe(
      map((prescriptions: Prescription[]) =>
        prescriptions
          .map(p => ({ diagnosis: p.diagnosis, date: p.createdDate }))
          // Backend already returns newest-first; this guards the contract explicitly
          // in case ordering ever changes server-side without this component noticing.
          .sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime())
      )
    );

  goBack(): void {
    this.router.navigate(['/patients', this.patientId, 'view']);
  }
}
