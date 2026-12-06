import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleService, RoleData } from '../../services/role';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-role',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './role.html',
  styleUrl: './role.css',
})
export class Role implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  roles: RoleData[] = [];

  newRole: Omit<RoleData, 'id'> = {
    name: '',
    description: '',
  };

  editingRoleId: number | null = null;

  loading = false;
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private roleService: RoleService) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get canManageRoles(): boolean {
    return this.isAdmin;
  }

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.errorMessage = null;
    this.roleService.getRoles().subscribe({
      next: (data: RoleData[]) => {
        this.roles = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading roles:', error);
        this.errorMessage =
          'Failed to load roles. Please make sure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addRole(): void {
    this.saveRole(false);
  }

  updateRole(): void {
    if (this.editingRoleId === null) {
      return;
    }
    this.saveRole(true);
  }

  private saveRole(isUpdate: boolean): void {
    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;

    const request$ = isUpdate
      ? this.roleService.updateRole(this.editingRoleId!, this.newRole)
      : this.roleService.addRole(this.newRole);

    request$.subscribe({
      next: (role: RoleData) => {
        if (isUpdate) {
          const index = this.roles.findIndex((r) => r.id === role.id);
          if (index !== -1) {
            this.roles[index] = role;
          }
          this.successMessage = 'Role updated successfully.';
        } else {
          this.roles.push(role);
          this.successMessage = 'Role created successfully.';
        }
        this.resetForm();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error saving role:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to save role.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editRole(role: RoleData): void {
    this.editingRoleId = role.id;
    this.newRole = {
      name: role.name,
      description: role.description,
    };
    this.errorMessage = null;
    this.successMessage = null;
  }

  deleteRole(id: number): void {
    if (!confirm('Are you sure you want to delete this role?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    this.roleService.deleteRole(id).subscribe({
      next: () => {
        this.roles = this.roles.filter((r) => r.id !== id);
        this.successMessage = 'Role deleted successfully.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error deleting role:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to delete role.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.newRole = {
      name: '',
      description: '',
    };
    this.editingRoleId = null;
    this.errorMessage = null;
    this.successMessage = null;
  }
}
