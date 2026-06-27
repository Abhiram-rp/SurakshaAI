import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

interface QuickAction {
  label: string;
  icon: string;
  route: string;
}

interface StatCard {
  label: string;
  value: string;
  trend?: string;
}

@Component({
  selector: 'app-home-page',
  imports: [CommonModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {

  private router = inject(Router);

  today = new Date();

  clinicName = 'Suraksha Dental Clinic';

  quickActions: QuickAction[] = [
    { label: 'Add new patient', icon: 'patient', route: '/patients/new' },
    // { label: 'Upload X-ray / doc', icon: 'upload', route: '/uploads/new' },
    { label: 'View patient list', icon: 'list', route: '/patients' },
    // { label: 'Schedule appointment', icon: 'calendar', route: '/appointments/new' },
    { label: 'Write prescription', icon: 'prescription', route: '/prescriptions/new' },
    // { label: 'Record payment', icon: 'payment', route: '/payments/new' }
  ];

  // Dummy data - replace with real service calls once those endpoints exist
  totalPatients: StatCard = { label: 'Total patients', value: '482', trend: '+12 this month' };
  outstandingPayments: StatCard = { label: 'Outstanding payments', value: '$3,240', trend: '7 invoices overdue' };
  revenueThisMonth: StatCard = { label: 'Revenue this month', value: '$18,650', trend: '+8% vs last month' };

  performanceSnapshot = {
    chairUtilization: 78,
    avgWaitTime: '12 min',
    noShowRate: '4%'
  };

  upcomingAppointments = [
    { time: '9:00 AM', patientName: 'Rohan Mehta', procedure: 'Root canal', dentist: 'Dr. Smitha' },
    { time: '10:30 AM', patientName: 'Aditi Sharma', procedure: 'Cleaning', dentist: 'Dr. Shubhashini' },
    { time: '11:15 AM', patientName: 'Kabir Singh', procedure: 'Braces', dentist: 'Dr. Lakshmikanth' },
    { time: '2:00 PM', patientName: 'Sam Lee', procedure: 'Extarction', dentist: 'Dr. Ranjit Singh' }
  ];

  get greeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Good morning, Dr. Shubha';
    if (hour < 17) return 'Good afternoon, Dr. Shubha';
    return 'Good evening, Dr. Shubha';
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  logout(): void {
    // Wire up to real auth/session clearing once authentication exists
    this.router.navigate(['/login']);
  }
}
