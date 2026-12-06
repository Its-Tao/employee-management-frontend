import { Routes } from '@angular/router';

import { Login } from './auth/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Employee } from './pages/employee/employee';
import { Department } from './pages/department/department';
import { Role } from './pages/role/role';
import { User } from './pages/users/user/user';
import { Salary } from './pages/salaries/salary/salary';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    component: Login,
  },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard],
  },

  {
    path: 'employee',
    loadComponent: () => import('./pages/employee/employee').then((m) => m.Employee),
    canActivate: [authGuard],
  },

  {
    path: 'department',
    component: Department,
    canActivate: [authGuard],
  },

  {
    path: 'role',
    component: Role,
    canActivate: [authGuard],
  },

  {
    path: 'users',
    component: User,
    canActivate: [authGuard],
  },

  {
    path: 'salaries',
    component: Salary,
    canActivate: [authGuard],
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
