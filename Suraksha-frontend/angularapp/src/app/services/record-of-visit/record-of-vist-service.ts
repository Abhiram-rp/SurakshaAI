import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { RecordOfVisit } from "../../models/patient.model";


@Injectable({
  providedIn: 'root'
})
export class RecordOfVisitService {

  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/records-of-visit';

  createRecordOfVisit(record: RecordOfVisit): Observable<RecordOfVisit> {
    return this.http.post<RecordOfVisit>(this.baseUrl, record);
  }

  getRecordOfVisitById(id: string): Observable<RecordOfVisit> {
    return this.http.get<RecordOfVisit>(`${this.baseUrl}/${id}`);
  }

  getAllRecordsOfVisit(): Observable<RecordOfVisit[]> {
    return this.http.get<RecordOfVisit[]>(this.baseUrl);
  }

  getRecordsOfVisitByPatientId(patientId: string): Observable<RecordOfVisit[]> {
    return this.http.get<RecordOfVisit[]>(`${this.baseUrl}/patient/${patientId}`);
  }

  updateRecordOfVisit(id: string, record: RecordOfVisit): Observable<RecordOfVisit> {
    return this.http.put<RecordOfVisit>(`${this.baseUrl}/${id}`, record);
  }

  deleteRecordOfVisit(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}