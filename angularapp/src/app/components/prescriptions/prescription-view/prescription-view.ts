import { Component, inject, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Patient, RecordOfVisit } from '../../../models/patient.model';
import { Prescription } from '../../../models/prescription.model';
import { PatientService } from '../../../services/patient/patient-service';
import { ToastService } from '../../../services/toast/toast-service';
import { RecordOfVisitService } from '../../../services/record-of-visit/record-of-vist-service';

interface PrescriptionViewData {
  record: RecordOfVisit;
  patient: Patient;
}

@Component({
  selector: 'app-prescription-view',
  imports: [CommonModule],
  templateUrl: './prescription-view.html',
  styleUrl: './prescription-view.css'
})
export class PrescriptionView {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private patientService = inject(PatientService);
  private recordOfVisitService = inject(RecordOfVisitService);
  private toastService = inject(ToastService);

  @ViewChild('rxDocument') rxDocumentRef!: ElementRef<HTMLElement>;

  clinicName = 'Suraksha Dental Clinic';
  clinicAddressLine1 = 'Krishna Complex, Sri, Shivananda Nagar,';
  clinicAddressLine2 = 'Vijayanagar, Bengaluru, Karnataka 560072';
  clinicContact = '+91 9741104144';
  doctorName = 'Dr. Shubha NC, BDS';

  generatedAt = new Date();
  pdfStatus: 'idle' | 'generating' | 'done' = 'idle';

  prescriptionId: string = this.route.snapshot.paramMap.get('id') ?? '';

  data$: Observable<PrescriptionViewData> = this.recordOfVisitService
    .getRecordOfVisitById(this.prescriptionId)
    .pipe(
      switchMap(record =>
        this.patientService.getPatientById(record.patientId).pipe(
          map(patient => ({ record, patient }))
        )
      )
    );

    async generatePdf(): Promise<void> {
    const element = this.rxDocumentRef?.nativeElement;
    if (!element) {
      return;
    }

    this.pdfStatus = 'generating';
    this.cdr.markForCheck();

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let positionY = 0;

      pdf.addImage(imgData, 'PNG', 0, positionY, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        positionY = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, positionY, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `prescription-${this.prescriptionId}.pdf`;
      pdf.save(fileName);

      this.pdfStatus = 'done';
      this.toastService.showSuccess('PDF printed.');
      this.cdr.markForCheck();
    } catch (err) {
      console.error('Failed to generate PDF', err);
      this.toastService.showError('Failed to generate PDF');
      this.cdr.markForCheck();
      // pdfStatus deliberately stays 'generating' per your earlier request
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}