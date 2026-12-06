import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { UserService, UserData } from '../../../services/user';
import { AuthService } from '../../../auth/auth.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './user.html',
  styleUrl: './user.css',
})
export class User implements OnInit {
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  users: UserData[] = [];

  newUser: Omit<UserData, 'id'> = {
    username: '',
    password: '',
    email: '',
    employeeId: null,
    roleId: 0,
  };

  editingUserId: number | null = null;

  loading = false;
  saving = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private userService: UserService) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get canManageUsers(): boolean {
    return this.isAdmin;
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = null;
    this.userService.getUsers().subscribe({
      next: (data: UserData[]) => {
        this.users = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading users:', error);
        this.errorMessage =
          'Failed to load users. Please make sure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addUser(): void {
    this.saveUser(false);
  }

  updateUser(): void {
    if (this.editingUserId === null) {
      return;
    }
    this.saveUser(true);
  }

  private saveUser(isUpdate: boolean): void {
    this.saving = true;
    this.errorMessage = null;
    this.successMessage = null;

    const request$ = isUpdate
      ? this.userService.updateUser(this.editingUserId!, this.newUser)
      : this.userService.addUser(this.newUser);

    request$.subscribe({
      next: (user: UserData) => {
        if (isUpdate) {
          const index = this.users.findIndex((u) => u.id === user.id);
          if (index !== -1) {
            this.users[index] = user;
          }
          this.successMessage = 'User updated successfully.';
        } else {
          this.users.push(user);
          this.successMessage = 'User created successfully.';
        }
        this.resetForm();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error saving user:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to save user.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editUser(user: UserData): void {
    this.editingUserId = user.id;
    this.newUser = {
      username: user.username,
      password: '',
      email: user.email,
      employeeId: user.employeeId,
      roleId: user.roleId,
    };
    this.errorMessage = null;
    this.successMessage = null;
  }

  deleteUser(id: number): void {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.users = this.users.filter((u) => u.id !== id);
        this.successMessage = 'User deleted successfully.';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error deleting user:', error);
        this.errorMessage =
          error.error?.message || error.error?.error || 'Failed to delete user.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.newUser = {
      username: '',
      password: '',
      email: '',
      employeeId: null,
      roleId: 0,
    };
    this.editingUserId = null;
    this.errorMessage = null;
    this.successMessage = null;
  }
}
