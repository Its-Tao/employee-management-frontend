import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SalaryService, SalaryData } from '../../../services/salary';
import { AuthService } from '../../../auth/auth.service';

@Component({
  selector: 'app-salary',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './salary.html',
  styleUrl: './salary.css',
})
export class Salary implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  salaries: SalaryData[] = [];

  newSalary: Omit<SalaryData, 'id'> = {
    amount: 0,
    paymentDate: '',
    employeeId: 0,
  };

  editingSalaryId: number | null = null;

  loading = false;
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private salaryService: SalaryService) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get isHr(): boolean {
    return this.authService.isHr();
  }

  get canManageSalaries(): boolean {
    return this.isAdmin || this.isHr;
  }

  ngOnInit(): void {
    this.loadSalaries();
  }

  loadSalaries(): void {
    this.loading = true;
    this.errorMessage = null;
    this.salaryService.getSalaries().subscribe({
      next: (data: SalaryData[]) => {
        this.salaries = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading salaries:', error);
        this.errorMessage =
          'Failed to load salaries. Please make sure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addSalary(): void {
    this.saveSalary(false);
  }

  updateSalary(): void {
    if (this.editingSalaryId === null) {
      return;
    }
    this.saveSalary(true);
  }

  private saveSalary(isUpdate: boolean): void {
    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;

    const request$ = isUpdate
      ? this.salaryService.updateSalary(this.editingSalaryId!, this.newSalary)
      : this.salaryService.addSalary(this.newSalary);

    request$.subscribe({
      next: (salary: SalaryData) => {
        if (isUpdate) {
          const index = this.salaries.findIndex((s) => s.id === salary.id);
          if (index !== -1) {
            this.salaries[index] = salary;
          }
          this.successMessage = 'Salary record updated successfully.';
        } else {
          this.salaries.push(salary);
          this.successMessage = 'Salary record created successfully.';
        }
        this.resetForm();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error saving salary:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to save salary record.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editSalary(salary: SalaryData): void {
    this.editingSalaryId = salary.id;
    this.newSalary = {
      amount: salary.amount,
      paymentDate: salary.paymentDate,
      employeeId: salary.employeeId,
    };
    this.errorMessage = null;
    this.successMessage = null;
  }

  deleteSalary(id: number): void {
    if (!confirm('Are you sure you want to delete this salary record?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    this.salaryService.deleteSalary(id).subscribe({
      next: () => {
        this.salaries = this.salaries.filter((s) => s.id !== id);
        this.successMessage = 'Salary record deleted successfully.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error deleting salary:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to delete salary record.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.newSalary = {
      amount: 0,
      paymentDate: '',
      employeeId: 0,
    };
    this.editingSalaryId = null;
    this.errorMessage = null;
    this.successMessage = null;
  }
}
