import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-error-page',
  imports: [],
  templateUrl: './error-page.html',
  styleUrl: './error-page.css',
})
export class ErrorPage {

  private router = inject(Router);

  goHome(): void {
    this.router.navigate(['/']);
  }

  goToPatients(): void {
    this.router.navigate(['/patients']);
  }
}
