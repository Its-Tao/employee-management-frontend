import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService, LoginRequest } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  credentials: LoginRequest = {
    username: '',
    password: ''
  };

  errorMessage: string = '';
  errorDetails: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const sessionExpired = this.route.snapshot.queryParamMap.get('sessionExpired');
    if (sessionExpired === 'true') {
      this.errorMessage = 'Your session has expired. Please sign in again.';
      this.errorDetails = 'Your JWT token is no longer valid. Log in to continue.';
    }
  }

  onLogin(): void {

    this.errorMessage = '';
    this.errorDetails = '';
    this.isLoading = true;

    this.authService.login(this.credentials).subscribe({

      next: (response) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        console.log('Login successful:', response);
        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        console.error('Login error:', error);

        // Network error: backend not reachable at all
        if (!error.status || error.status === 0) {
          this.errorMessage =
            'Cannot connect to the backend.';
          this.errorDetails =
            'Make sure the Spring Boot server is running on http://localhost:8080 and MySQL is started.';
          return;
        }

        // Try to read the backend's error message from the response body
        const backendMessage = error.error?.message || error.error?.error || '';

        switch (error.status) {
          case 400:
            this.errorMessage = 'Invalid login request.';
            this.errorDetails = backendMessage || 'Check that username and password are provided.';
            break;

          case 401:
            this.errorMessage = 'Invalid username or password.';
            this.errorDetails =
              backendMessage ||
              'Invalid credentials. Roles are seeded on startup, but no default admin user is created—make sure an admin user exists in the database.';
            break;

          case 403:
            this.errorMessage = 'Access forbidden.';
            this.errorDetails = backendMessage || 'Your account does not have permission to log in.';
            break;

          case 404:
            this.errorMessage = 'Login endpoint not found.';
            this.errorDetails = 'The backend may be running an older version. Check the server URL.';
            break;

          case 500:
            this.errorMessage = 'Server error (500).';
            this.errorDetails =
              backendMessage ||
              'Check the backend console logs. Common causes: MySQL not running, JWT secret missing, or port 8080 already in use.';
            break;

          default:
            this.errorMessage = `Login failed (HTTP ${error.status}).`;
            this.errorDetails = backendMessage || 'Unexpected error. Check the browser console and backend logs.';
            break;
        }
      }

    });
  }
}