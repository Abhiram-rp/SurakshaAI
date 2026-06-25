import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { Patient } from '../../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {

    private readonly baseUrl = 'http://localhost:8080/api/patients';

    constructor(private http: HttpClient){}

    createPatient(patient: Patient): Observable<Patient>{
        return this.http.post<Patient>(this.baseUrl, patient);
    }

    getPatientById(id: string): Observable<Patient>{
        return this.http.get<Patient>(`${this.baseUrl}/${id}`);
    }

    getAllPatients(): Observable<Patient[]>{
        return this.http.get<Patient[]>(this.baseUrl);
    }

    updatePatient(id: string, patient: Patient): Observable<Patient>{
        return this.http.put<Patient>(`${this.baseUrl}/${id}`,patient);
    }

    deletePatient(id: string): Observable<void>{
        return this.http.delete<void>(`${this.baseUrl}/${id}`); 
    }
}
