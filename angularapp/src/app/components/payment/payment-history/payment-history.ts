import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';
import { Patient, Payment } from '../../../models/patient.model';
import { PatientService } from '../../../services/patient/patient-service';
import { PaymentService } from '../../../services/payment/payment-service';


@Component({
  selector: 'app-payment-history',
  imports: [CommonModule],
  templateUrl: './payment-history.html',
  styleUrl: './payment-history.css'
})
export class PaymentHistory {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);
  private paymentService = inject(PaymentService);

  patientId: string = this.route.snapshot.paramMap.get('id') ?? '';

  patient$: Observable<Patient> = this.patientService.getPatientById(this.patientId);

  payments$: Observable<Payment[]> = this.paymentService
    .getPaymentsByPatientId(this.patientId);

  formatSpeciality(value: string): string {
    return value.replace('_', ' ');
  }

  goBack(): void {
    this.router.navigate(['/patients', this.patientId, 'view']);
  }
}