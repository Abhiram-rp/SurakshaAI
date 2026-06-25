import { Component, inject } from '@angular/core';
import { Prescription } from '../../../models/prescription.model';
import { Patient } from '../../../models/patient.model';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../../services/patient/patient-service';
import { PrescriptionService } from '../../../services/prescription/prescription-service';
import { Observable, switchMap, map } from 'rxjs';

interface PrescriptionViewData {
  prescription: Prescription;
  patient: Patient;
}

@Component({
  selector: 'app-prescription-view',
  imports: [CommonModule],
  templateUrl: './prescription-view.html',
  styleUrl: './prescription-view.css',
})
export class PrescriptionView {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);
  private prescriptionService = inject(PrescriptionService);

  // Hardcoded clinic details - move to a config/settings service once one exists
  clinicName = 'Suraksha Dental Clinic';
  clinicAddress = ' Krishna Complex, Sri, Shivananda Nagar, Vijayanagar, Bengaluru, Karnataka 560072';
  clinicContact = '+91 9741104144';
  doctorName = 'Dr. Shubha NC, BDS';

  generatedAt = new Date();

  prescriptionId: string = this.route.snapshot.paramMap.get('id') ?? '';

  data$: Observable<PrescriptionViewData> = this.prescriptionService
    .getPrescriptionById(this.prescriptionId)
    .pipe(
      switchMap(prescription =>
        this.patientService.getPatientById(prescription.patientId).pipe(
          map(patient => ({ prescription, patient }))
        )
      )
    );

  print(): void {
    document.body.classList.add('printing-prescription');
    window.print();

    // Cleanup after the print dialog closes (afterprint fires on both print and cancel)
    const cleanup = () => {
      document.body.classList.remove('printing-prescription');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

}
