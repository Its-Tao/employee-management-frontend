import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EmployeeService, EmployeeData } from '../../services/employee';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css',
})
export class Employee implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  employees: EmployeeData[] = [];

  newEmployee: Omit<EmployeeData, 'id' | 'departmentName'> = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    departmentId: null,
    position: '',
    salary: 0,
  };

  editingEmployeeId: number | null = null;

  loading = false;
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private employeeService: EmployeeService) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get isHr(): boolean {
    return this.authService.isHr();
  }

  get canManageEmployees(): boolean {
    return this.isAdmin || this.isHr;
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.errorMessage = null;
    this.employeeService.getEmployees().subscribe({
      next: (data: EmployeeData[]) => {
        this.employees = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading employees:', error);
        this.errorMessage =
          'Failed to load employees. Please make sure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addEmployee(): void {
    this.saveEmployee(false);
  }

  updateEmployee(): void {
    if (this.editingEmployeeId === null) {
      return;
    }
    this.saveEmployee(true);
  }

  private saveEmployee(isUpdate: boolean): void {
    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;

    const request$ = isUpdate
      ? this.employeeService.updateEmployee(this.editingEmployeeId!, this.newEmployee)
      : this.employeeService.addEmployee(this.newEmployee);

    request$.subscribe({
      next: (employee: EmployeeData) => {
        if (isUpdate) {
          const index = this.employees.findIndex((e) => e.id === employee.id);
          if (index !== -1) {
            this.employees[index] = employee;
          }
          this.successMessage = 'Employee updated successfully.';
        } else {
          this.employees.push(employee);
          this.successMessage = 'Employee created successfully.';
        }
        this.resetForm();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error saving employee:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to save employee.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editEmployee(employee: EmployeeData): void {
    this.editingEmployeeId = employee.id;
    this.newEmployee = {
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      departmentId: employee.departmentId ?? null,
      position: employee.position,
      salary: employee.salary,
    };
    this.errorMessage = null;
    this.successMessage = null;
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure you want to delete this employee?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.employees = this.employees.filter((employee) => employee.id !== id);
        this.successMessage = 'Employee deleted successfully.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error deleting employee:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to delete employee.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.newEmployee = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      departmentId: null,
      position: '',
      salary: 0,
    };
    this.editingEmployeeId = null;
    this.errorMessage = null;
    this.successMessage = null;
  }

  clearMessages(): void {
    this.errorMessage = null;
    this.successMessage = null;
  }
}
