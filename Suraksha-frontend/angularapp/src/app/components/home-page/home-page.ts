import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Payment } from '../../models/patient.model';
import { PatientService } from '../../services/patient/patient-service';
import { PaymentService } from '../../services/payment/payment-service';


interface PendingPaymentEntry {
  payment: Payment;
  patientName: string;
}

interface QuickAction {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css'
})
export class HomePage {

  private router = inject(Router);
  private paymentService = inject(PaymentService);
  private patientService = inject(PatientService);

  today = new Date();
  clinicName = 'Cedarbrook Dental';

  quickActions: QuickAction[] = [
    { label: 'Add new patient', icon: 'patient', route: '/patients/new' },
    //{ label: 'Upload X-ray / doc', icon: 'upload', route: '/uploads/new' },
    { label: 'View patient list', icon: 'list', route: '/patients' },
    //{ label: 'Schedule appointment', icon: 'calendar', route: '/appointments/new' },
    { label: 'Record a visit', icon: 'prescription', route: '/records-of-visit/new' },
    { label: 'Record payment', icon: 'payment', route: '/payments/new' }
  ];

  // Dummy data for stats not yet backed by real endpoints
  totalPatients = { label: 'Total patients', value: '482', trend: '+12 this month' };
  revenueThisMonth = { label: 'Revenue this month', value: '₹18,650', trend: '+8% vs last month' };
  performanceSnapshot = {
    chairUtilization: 78,
    avgWaitTime: '12 min',
    noShowRate: '4%'
  };
  upcomingAppointments = [
    { time: '9:00 AM', patientName: 'Rohan Mehta', procedure: 'Root canal', dentist: 'Dr. Iyer' },
    { time: '10:30 AM', patientName: 'Aditi Sharma', procedure: 'Cleaning', dentist: 'Dr. Iyer' },
    { time: '11:15 AM', patientName: 'Kabir Singh', procedure: 'Filling', dentist: 'Dr. Rao' },
    { time: '2:00 PM', patientName: 'Sam Lee', procedure: 'Consultation', dentist: 'Dr. Rao' }
  ];

  // Live outstanding payments — joined with patient names
  pendingPaymentEntries$: Observable<PendingPaymentEntry[]> = combineLatest([
    this.paymentService.getPendingPayments(),
    this.patientService.getAllPatients()
  ]).pipe(
    map(([payments, patients]) => {
      const patientMap = new Map(patients.map(p => [p.id, p.name]));
      return payments.map(payment => ({
        payment,
        patientName: patientMap.get(payment.patientId) ?? 'Unknown patient'
      }));
    })
  );

  formatSpeciality(value: string): string {
    return value.replace(/_/g, ' ');
  }

  get greeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  goToPaymentHistory(patientId: string): void {
    this.router.navigate(['/patients', patientId, 'payment-history']);
  }

  logout(): void {
    this.router.navigate(['/login']);
  }
}