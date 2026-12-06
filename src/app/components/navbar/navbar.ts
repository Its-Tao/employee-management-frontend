import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  constructor(
    public authService: AuthService,
    public router: Router
  ) {}

  get username(): string {
    return localStorage.getItem('username') || 'User';
  }

  get userRole(): string {
    return localStorage.getItem('userRole') || 'EMPLOYEE';
  }

  isAdmin(): boolean {
    return this.userRole === 'ADMIN';
  }

  isHr(): boolean {
    return this.userRole === 'HR';
  }

  onLogout(): void {
    this.authService.logout();
    localStorage.removeItem('username');
    this.router.navigate(['/login']);
  }
}
