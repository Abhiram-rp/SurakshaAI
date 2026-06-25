import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Prescription } from '../../models/prescription.model';

@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {

    private http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/prescriptions';

    createPrescription(prescription: Prescription): Observable<Prescription> {
    return this.http.post<Prescription>(this.baseUrl, prescription);
  }

  getPrescriptionById(id: string): Observable<Prescription> {
    return this.http.get<Prescription>(`${this.baseUrl}/${id}`);
  }

  getAllPrescriptions(): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(this.baseUrl);
  }

  getPrescriptionsByPatientId(patientId: string): Observable<Prescription[]> {
    return this.http.get<Prescription[]>(`${this.baseUrl}/patient/${patientId}`);
  }

  updatePrescription(id: string, prescription: Prescription): Observable<Prescription> {
    return this.http.put<Prescription>(`${this.baseUrl}/${id}`, prescription);
  }

  deletePrescription(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
