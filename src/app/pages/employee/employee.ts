import { Component, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EmployeeService, EmployeeData } from '../../services/employee';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [DecimalPipe, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css',
})
export class Employee implements OnInit {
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

  constructor(private employeeService: EmployeeService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (data: EmployeeData[]) => {
        this.employees = data;
      },

      error: (error: any) => {
        console.error('Error loading employees:', error);
      },
    });
  }

  addEmployee(): void {
    this.employeeService.addEmployee(this.newEmployee).subscribe({
      next: (employee: EmployeeData) => {
        this.employees.push(employee);
        this.resetForm();
        console.log('Employee added successfully');
      },

      error: (error: any) => {
        console.error('Error adding employee:', error);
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
  }

  updateEmployee(): void {
    if (this.editingEmployeeId === null) {
      return;
    }

    this.employeeService.updateEmployee(this.editingEmployeeId, this.newEmployee).subscribe({
      next: (updatedEmployee: EmployeeData) => {
        const index = this.employees.findIndex((employee) => employee.id === updatedEmployee.id);
        if (index !== -1) {
          this.employees[index] = updatedEmployee;
        }
        this.resetForm();
        console.log('Employee updated successfully');
      },

      error: (error: any) => {
        console.error('Error updating employee:', error);
      },
    });
  }

  deleteEmployee(id: number): void {
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.employees = this.employees.filter((employee) => employee.id !== id);

        console.log('Employee deleted successfully');
      },

      error: (error: any) => {
        console.error('Error deleting employee:', error);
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
  }
}
