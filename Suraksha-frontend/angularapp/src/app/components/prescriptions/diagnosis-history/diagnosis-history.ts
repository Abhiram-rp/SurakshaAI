import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../../services/patient/patient-service';
import { Observable, map } from 'rxjs';
import { Patient } from '../../../models/patient.model';
import { Prescription } from '../../../models/prescription.model';
import { RecordOfVisitService } from '../../../services/record-of-visit/record-of-vist-service';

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
  private recordOfVisitService = inject(RecordOfVisitService);

  patientId: string = this.route.snapshot.paramMap.get('id') ?? '';

  patient$: Observable<Patient> = this.patientService.getPatientById(this.patientId);

  diagnosisEntries$: Observable<DiagnosisEntry[]> = this.recordOfVisitService
  .getRecordsOfVisitByPatientId(this.patientId)
  .pipe(
    map((records) =>
      records
        .map(r => ({ diagnosis: r.diagnosis, date: r.createdDate }))
        .sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime())
    )
  );

  goBack(): void {
    this.router.navigate(['/patients', this.patientId, 'view']);
  }
}
