import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

export interface AiCitation {
  source: string;
  excerpt: string;
}

export interface AiChatRequest {
  message: string;
  thread_id: string;
}

export interface AiChatResponse {
  thread_id: string;
  answer: string;
  agent: 'patient' | 'appointments' | 'knowledge' | 'general';
  citations: AiCitation[];
  safety_notice: string | null;
}

export interface ClinicAppointment {
  id: number;
  patient_id: string;
  patient_name: string;
  starts_at: string;
  duration_minutes: number;
  reason: string;
  dentist: string;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8001/api';

  chat(payload: AiChatRequest): Observable<AiChatResponse> {
    return this.http.post<AiChatResponse>(`${this.baseUrl}/chat`, payload);
  }

  getUpcomingAppointments(): Observable<{ appointments: ClinicAppointment[]; unavailable: boolean }> {
    return this.http.get<{ appointments: ClinicAppointment[] }>(`${this.baseUrl}/appointments`).pipe(
      // Keep service failure distinct from an empty schedule in the dashboard.
      map((response) => ({ appointments: response.appointments, unavailable: false })),
      catchError(() => of({ appointments: [] as ClinicAppointment[], unavailable: true })),
    );
  }
}
