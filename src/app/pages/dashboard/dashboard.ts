import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { forkJoin } from 'rxjs';

import { EmployeeService, EmployeeData } from '../../services/employee';
import { DepartmentService } from '../../services/department';
import { RoleService } from '../../services/role';
import { SalaryService, SalaryData } from '../../services/salary';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  loading = true;
  error = '';

  totalEmployees = 0;
  totalDepartments = 0;
  totalRoles = 0;
  totalSalaries = 0;
  totalPayroll = 0;
  averageSalary = 0;
  highestSalary = 0;
  lowestSalary = 0;

  recentEmployees: EmployeeData[] = [];

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private roleService: RoleService,
    private salaryService: SalaryService,
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      employees: this.employeeService.getEmployees(),
      departments: this.departmentService.getDepartments(),
      roles: this.roleService.getRoles(),
      salaries: this.salaryService.getSalaries(),
    }).subscribe({
      next: ({ employees, departments, roles, salaries }) => {
        this.totalEmployees = employees.length;
        this.totalDepartments = departments.length;
        this.totalRoles = roles.length;
        this.totalSalaries = salaries.length;

        const amounts = salaries.map((s) => s.amount ?? 0);
        this.totalPayroll = amounts.reduce((sum, a) => sum + a, 0);
        this.averageSalary = amounts.length ? this.totalPayroll / amounts.length : 0;
        this.highestSalary = amounts.length ? Math.max(...amounts) : 0;
        this.lowestSalary = amounts.length ? Math.min(...amounts) : 0;

        this.recentEmployees = [...employees]
          .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
          .slice(0, 3);

        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        this.error = 'Failed to load dashboard data from the backend. Make sure the server is running.';
        this.loading = false;
      },
    });
  }

  reload(): void {
    this.loadData();
  }
}
