import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api-config';

export interface SalaryData {
  id: number;
  amount: number;
  paymentDate: string;
  employeeId: number;
}

@Injectable({
  providedIn: 'root',
})
export class SalaryService {
  private apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiUrl = `${apiBaseUrl}/salaries`;
  }

  // GET - Get all salaries
  getSalaries(): Observable<SalaryData[]> {
    return this.http.get<SalaryData[]>(this.apiUrl);
  }

  // POST - Add salary for an employee
  addSalary(salary: Omit<SalaryData, 'id'>): Observable<SalaryData> {
    return this.http.post<SalaryData>(this.apiUrl, salary);
  }

  // PUT - Update salary
  updateSalary(id: number, salary: Omit<SalaryData, 'id'>): Observable<SalaryData> {
    return this.http.put<SalaryData>(`${this.apiUrl}/${id}`, salary);
  }

  // DELETE - Delete salary
  deleteSalary(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
