import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DepartmentService, DepartmentData } from '../../services/department';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './department.html',
  styleUrl: './department.css',
})
export class Department implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  departments: DepartmentData[] = [];

  newDepartment: Omit<DepartmentData, 'id'> = {
    name: '',
    description: '',
  };

  editingDepartmentId: number | null = null;

  loading = false;
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private departmentService: DepartmentService) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get isHr(): boolean {
    return this.authService.isHr();
  }

  get canManageDepartments(): boolean {
    return this.isAdmin || this.isHr;
  }

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.loading = true;
    this.errorMessage = null;
    this.departmentService.getDepartments().subscribe({
      next: (data: DepartmentData[]) => {
        this.departments = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading departments:', error);
        this.errorMessage =
          'Failed to load departments. Please make sure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addDepartment(): void {
    this.saveDepartment(false);
  }

  updateDepartment(): void {
    if (this.editingDepartmentId === null) {
      return;
    }
    this.saveDepartment(true);
  }

  private saveDepartment(isUpdate: boolean): void {
    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;

    const request$ = isUpdate
      ? this.departmentService.updateDepartment(this.editingDepartmentId!, this.newDepartment)
      : this.departmentService.addDepartment(this.newDepartment);

    request$.subscribe({
      next: (department: DepartmentData) => {
        if (isUpdate) {
          const index = this.departments.findIndex((d) => d.id === department.id);
          if (index !== -1) {
            this.departments[index] = department;
          }
          this.successMessage = 'Department updated successfully.';
        } else {
          this.departments.push(department);
          this.successMessage = 'Department created successfully.';
        }
        this.resetForm();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error saving department:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to save department.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editDepartment(department: DepartmentData): void {
    this.editingDepartmentId = department.id;
    this.newDepartment = {
      name: department.name,
      description: department.description,
    };
    this.errorMessage = null;
    this.successMessage = null;
  }

  deleteDepartment(id: number): void {
    if (!confirm('Are you sure you want to delete this department?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    this.departmentService.deleteDepartment(id).subscribe({
      next: () => {
        this.departments = this.departments.filter((d) => d.id !== id);
        this.successMessage = 'Department deleted successfully.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error deleting department:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to delete department.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.newDepartment = {
      name: '',
      description: '',
    };
    this.editingDepartmentId = null;
    this.errorMessage = null;
    this.successMessage = null;
  }
}
