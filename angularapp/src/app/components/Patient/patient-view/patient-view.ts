import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Patient } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';

@Component({
  selector: 'app-patient-view',
  imports: [CommonModule],
  templateUrl: './patient-view.html',
  styleUrl: './patient-view.css',
})
export class PatientView {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);

  patientId: string = this.route.snapshot.paramMap.get('id') ?? '';

  patient$: Observable<Patient> = this.patientService.getPatientById(this.patientId);

  goToEdit(): void {
    this.router.navigate(['/patients', this.patientId, 'edit']);
  }

  goBack(): void {
    this.router.navigate(['/patients']);
  }
}
