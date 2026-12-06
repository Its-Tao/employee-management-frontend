
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from '../core/api-config';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponseDTO {
  token: string;
  tokenType: string;
  username: string;
  role: string;
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiUrl = `${apiBaseUrl}/auth`;
  }

  login(credentials: LoginRequest): Observable<AuthResponseDTO> {
    return this.http.post<AuthResponseDTO>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        if (response.username) {
          localStorage.setItem('username', response.username);
        }
        if (response.role) {
          localStorage.setItem('userRole', response.role);
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserRole(): string {
    return localStorage.getItem('userRole') || 'EMPLOYEE';
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }

  isHr(): boolean {
    return this.getUserRole() === 'HR';
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userRole');
  }
}
