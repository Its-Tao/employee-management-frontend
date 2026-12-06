# Employee Management Frontend

Angular 21 frontend for the Employee Management System. Consumes the Spring Boot 3.3.5 backend REST API (JWT authentication, role-based authorization, full CRUD for employees, departments, roles, users, and salaries).

All HTTP requests are routed through a single configurable backend base URL, so the whole application talks to one backend.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Angular 21 (standalone components) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| HTTP client | Angular HttpClient with interceptors |
| Build tool | npm / Angular CLI |
| Forms | Angular Reactive/Template-driven FormsModule |

## Project Structure

```
src/
├── app/
│   ├── app.config.ts            # Application providers + API_BASE_URL
│   ├── app.routes.ts            # Route definitions
│   ├── core/
│   │   └── api-config.ts        # API_BASE_URL injection token (single source of truth)
│   ├── auth/
│   │   ├── auth.service.ts      # Login / token storage
│   │   ├── auth.interceptor.ts  # Attaches Bearer token to backend requests
│   │   └── login/               # Login page
│   ├── components/              # footer, loading, navbar, sidebar
│   ├── pages/
│   │   ├── dashboard/
│   │   ├── employee/
│   │   ├── department/
│   │   ├── role/
│   │   ├── salaries/salary/
│   │   └── users/user/
│   └── services/
│       ├── employee.ts
│       ├── department.ts
│       ├── role.ts
│       ├── user.ts
│       └── salary.ts
├── main.ts
├── index.html
└── styles.css
```

## Setup & Run

### Prerequisites
- Node.js 18+
- npm (comes with Node)
- Backend running at `http://localhost:8080` (see backend README)

### Install dependencies
```bash
npm install
```

### Start the development server
```bash
npm start
# or
ng serve
```

The app will be available at **http://localhost:4200**.

### Build for production
```bash
npm run build
# or
ng build
```
Output is generated in `dist/employee-management-fronted`.

## Backend Integration

### Single backend base URL
All frontend services build their URLs from one injection token, `API_BASE_URL`, provided in `src/app/app.config.ts`:

```ts
{ provide: API_BASE_URL, useValue: 'http://localhost:8080' },
```

To point the frontend at a different backend (e.g. production), change that one value — no service edits required.

### Authentication
1. Call `POST /auth/login` with `{ username, password }`.
2. The backend returns an `AuthResponseDTO` (`{ token, tokenType, username, expiresIn }`).
3. The frontend stores the JWT in `localStorage` under the key `token`.
4. The `auth.interceptor` attaches `Authorization: Bearer <token>` to every request whose URL starts with `API_BASE_URL`.
5. On logout, the token is removed from `localStorage`.

### Endpoint mapping (frontend service → backend)

| Service | Method | Backend endpoint | Access |
|---------|--------|------------------|--------|
| AuthService | POST | `/auth/login` | Public |
| EmployeeService | GET | `/employees` | Authenticated |
| EmployeeService | GET | `/employees/{id}` | Authenticated |
| EmployeeService | POST | `/employees` | ADMIN / HR |
| EmployeeService | PUT | `/employees/{id}` | ADMIN / HR |
| EmployeeService | DELETE | `/employees/{id}` | ADMIN |
| DepartmentService | GET | `/departments` | Authenticated |
| DepartmentService | GET | `/departments/{id}` | Authenticated |
| DepartmentService | POST | `/departments` | ADMIN / HR |
| DepartmentService | PUT | `/departments/{id}` | ADMIN / HR |
| DepartmentService | DELETE | `/departments/{id}` | ADMIN |
| RoleService | GET | `/roles` | Authenticated |
| RoleService | GET | `/roles/{id}` | Authenticated |
| RoleService | POST | `/roles` | ADMIN |
| RoleService | PUT | `/roles/{id}` | ADMIN |
| RoleService | DELETE | `/roles/{id}` | ADMIN |
| UserService | GET | `/users` | Authenticated |
| UserService | GET | `/users/{id}` | Authenticated |
| UserService | POST | `/users` | ADMIN |
| UserService | PUT | `/users/{id}` | ADMIN |
| UserService | DELETE | `/users/{id}` | ADMIN |
| SalaryService | GET | `/salaries` | Authenticated |
| SalaryService | GET | `/salaries/{id}` | Authenticated |
| SalaryService | POST | `/salaries` | ADMIN / HR |
| SalaryService | PUT | `/salaries/{id}` | ADMIN / HR |
| SalaryService | DELETE | `/salaries/{id}` | ADMIN |

### DTO notes (aligned with backend)
- **Employee**: uses `departmentId: number` (not a department name string). The response may include `departmentName` for display.
- **Salary**: `POST /salaries` expects `{ amount, paymentDate, employeeId }` in the body; `paymentDate` is ISO `yyyy-MM-dd`, `amount` is a decimal.
- **User**: `password` is write-only; never returned in responses.

## Default Seed Data (backend)
The backend seeds only system reference roles on startup:
- Roles: `ADMIN`, `HR`, `EMPLOYEE`

No default admin user or employee is hardcoded anymore. All business data (employees, salaries, departments, users) must be created through the REST API so the admin sees only real data they have added. Make sure at least one `ADMIN` user exists in the database before logging in.

## Error Handling
- `401` — token missing/expired → redirect to login.
- `403` — insufficient role → show "insufficient permissions".
- `404` — resource not found.
- `400` — validation error.
- `500` — internal server error.

## CORS
The backend enables CORS for frontend integration. If your frontend runs on a different port/domain, ensure that origin is in `setAllowedOriginPatterns` in the backend `SecurityConfig.java` (default allows all origins `*` with credentials).

## Scripts
```bash
npm start        # ng serve (dev server on :4200)
npm run build    # ng build (production bundle to dist/)
npm test         # ng test
```
