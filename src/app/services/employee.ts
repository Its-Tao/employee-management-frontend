import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api-config';

export interface EmployeeData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  salary: number;
  departmentId: number | null;
  departmentName?: string;
}

type EmployeeRequest = Omit<EmployeeData, 'id' | 'departmentName'>;

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private apiUrl: string;

  constructor(private http: HttpClient, @Inject(API_BASE_URL) apiBaseUrl: string) {
    this.apiUrl = `${apiBaseUrl}/employees`;
  }

  getEmployees(): Observable<EmployeeData[]> {
    return this.http.get<EmployeeData[]>(this.apiUrl);
  }

  getEmployeeById(id: number): Observable<EmployeeData> {
    return this.http.get<EmployeeData>(`${this.apiUrl}/${id}`);
  }

  addEmployee(employee: EmployeeRequest): Observable<EmployeeData> {
    return this.http.post<EmployeeData>(this.apiUrl, employee);
  }

  updateEmployee(id: number, employee: EmployeeRequest): Observable<EmployeeData> {
    return this.http.put<EmployeeData>(`${this.apiUrl}/${id}`, employee);
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
