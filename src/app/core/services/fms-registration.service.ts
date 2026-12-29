import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  FmsBatchSyncResponse,
  FmsInitialSyncPreviewResponse,
  FmsIntegrationStatusSummary,
  FmsStudentPushResult,
  FmsStudentSyncDetail
} from '../models/admission.model';

@Injectable({
  providedIn: 'root'
})
export class FmsRegistrationService {
  private readonly baseUrl = `${environment.apiUrl}/integrations/fms/registrations`;

  constructor(private http: HttpClient) { }

  getStatus(session?: string): Observable<FmsIntegrationStatusSummary> {
    let params = new HttpParams();
    if (session) params = params.set('session', session);
    return this.http.get<any>(`${this.baseUrl}/status`, { params }).pipe(
      map(res => res?.data || res)
    );
  }

  previewInitialSync(session?: string): Observable<FmsInitialSyncPreviewResponse> {
    let params = new HttpParams();
    if (session) params = params.set('session', session);
    return this.http.get<any>(`${this.baseUrl}/initial-sync/preview`, { params }).pipe(
      map(res => res?.data || res)
    );
  }

  executeInitialSync(session?: string, retryFailedOnly: boolean = false): Observable<FmsBatchSyncResponse> {
    let params = new HttpParams().set('retryFailedOnly', String(retryFailedOnly));
    if (session) params = params.set('session', session);
    return this.http.post<any>(`${this.baseUrl}/initial-sync`, null, { params }).pipe(
      map(res => res?.data || res)
    );
  }

  retryFailed(session?: string): Observable<FmsBatchSyncResponse> {
    let params = new HttpParams();
    if (session) params = params.set('session', session);
    return this.http.post<any>(`${this.baseUrl}/retry-failed`, null, { params }).pipe(
      map(res => res?.data || res)
    );
  }

  pushStudent(studentId: number): Observable<FmsStudentPushResult> {
    return this.http.post<any>(`${this.baseUrl}/students/${studentId}/push`, null).pipe(
      map(res => res?.data || res)
    );
  }

  getStudentSyncDetail(studentId: number): Observable<FmsStudentSyncDetail> {
    return this.http.get<any>(`${this.baseUrl}/students/${studentId}`).pipe(
      map(res => res?.data || res)
    );
  }
}
