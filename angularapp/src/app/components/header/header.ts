import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  private router = inject(Router);

  today = new Date();

  clinicName = 'Suraksha Dental Clinic';

    get greeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Good morning, Dr. Shubha';
    if (hour < 17) return 'Good afternoon, Dr. Shubha';
    return 'Good evening, Dr. Shubha';
  }

    logout(): void {
    // Wire up to real auth/session clearing once authentication exists
    this.router.navigate(['/login']);
  }
}
