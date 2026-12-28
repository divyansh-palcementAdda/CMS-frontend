import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  CommissionFilterOptions,
  CommissionFilterRequest,
  CommissionPageResponse,
  CommissionPaymentPreview,
  CommissionPaymentRecord,
  CommissionPayRequest,
  ConsultancyCommissionRow,
  StudentCommissionRow,
  UserCommissionRow
} from '../models/commission.model';

@Injectable({ providedIn: 'root' })
export class CommissionService {
  private readonly baseUrl = `${environment.apiUrl}/commissions`;

  constructor(private http: HttpClient) {}

  getConsultancyCommissions(req: CommissionFilterRequest): Observable<CommissionPageResponse<ConsultancyCommissionRow>> {
    return this.http.post<any>(`${this.baseUrl}/consultancies/paged`, req).pipe(
      map(res => res?.data ?? res)
    );
  }

  getUserCommissions(req: CommissionFilterRequest): Observable<CommissionPageResponse<UserCommissionRow>> {
    return this.http.post<any>(`${this.baseUrl}/users/paged`, req).pipe(
      map(res => res?.data ?? res)
    );
  }

  getStudentCommissions(req: CommissionFilterRequest): Observable<CommissionPageResponse<StudentCommissionRow>> {
    return this.http.post<any>(`${this.baseUrl}/students/paged`, req).pipe(
      map(res => res?.data ?? res)
    );
  }

  getFilterOptions(): Observable<CommissionFilterOptions> {
    return this.http.get<any>(`${this.baseUrl}/filters`).pipe(
      map(res => res?.data ?? res)
    );
  }

  getConsultancyPaymentPreview(consultancyId: number, session?: string, courseId?: number | null): Observable<CommissionPaymentPreview> {
    let params = new HttpParams();
    if (session) params = params.set('session', session);
    if (courseId) params = params.set('courseId', String(courseId));
    return this.http.get<any>(`${this.baseUrl}/consultancies/${consultancyId}/payment-preview`, { params }).pipe(
      map(res => res?.data ?? res)
    );
  }

  getUserPaymentPreview(userId: number, session?: string, consultancyId?: number | null, courseId?: number | null): Observable<CommissionPaymentPreview> {
    let params = new HttpParams();
    if (session) params = params.set('session', session);
    if (consultancyId) params = params.set('consultancyId', String(consultancyId));
    if (courseId) params = params.set('courseId', String(courseId));
    return this.http.get<any>(`${this.baseUrl}/users/${userId}/payment-preview`, { params }).pipe(
      map(res => res?.data ?? res)
    );
  }

  getStudentPaymentPreview(studentId: number): Observable<CommissionPaymentPreview> {
    return this.http.get<any>(`${this.baseUrl}/students/${studentId}/payment-preview`).pipe(
      map(res => res?.data ?? res)
    );
  }

  processPayment(payload: CommissionPayRequest): Observable<CommissionPaymentRecord> {
    return this.http.post<any>(`${this.baseUrl}/pay`, payload).pipe(
      map(res => res?.data ?? res)
    );
  }

  getPaymentHistory(consultancyId?: number | null, userId?: number | null, studentId?: number | null, limit = 20): Observable<CommissionPaymentRecord[]> {
    let params = new HttpParams().set('limit', String(limit));
    if (consultancyId) params = params.set('consultancyId', String(consultancyId));
    if (userId) params = params.set('userId', String(userId));
    if (studentId) params = params.set('studentId', String(studentId));
    return this.http.get<any>(`${this.baseUrl}/payments/history`, { params }).pipe(
      map(res => res?.data ?? res)
    );
  }
}
