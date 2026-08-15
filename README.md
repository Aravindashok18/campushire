# CampusHire

Placement and analytics portal built to replace tracking 800+ students' placement data across scattered Excel files. Centralizes student registration, drive-based eligibility checks, application tracking, and recruiter reporting.

## Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Chart.js
- **Backend:** Node.js, Express.js, MySQL (mysql2), JWT auth
- **Reporting:** Python (PyMySQL)

## Features

- Student self-registration with department, CGPA, and backlog tracking
- Recruitment drives scoped to eligible departments, with server-side CGPA/backlog enforcement on apply
- Real-time eligibility lookup: which students qualify for a drive and haven't applied yet, via an optimized JOIN over the students/departments/applications tables (not a correlated subquery per row)
- Recruiter view per drive: applicants with status management (applied → shortlisted → interviewing → offered/rejected), plus the eligible-but-not-applied pool
- Searchable admin student directory (name / roll number / email, filterable by department)
- Admin analytics dashboard: placement rate by department, offered-package distribution, and per-drive application funnel (Chart.js)
- Python scripts generating the CSV reports that used to be built by hand: placement summary, per-drive shortlists, weekly application volume

## Database schema

9 normalized tables — see [`backend/sql/schema.sql`](backend/sql/schema.sql):

`users`, `departments`, `students`, `companies`, `drives`, `drive_eligible_departments` (many-to-many junction), `applications`, `interview_rounds`, `placements`.

Indexes on `students(department_id, cgpa)`, `applications(drive_id, status)`, and `drives(company_id, status, min_cgpa)` support the eligibility and analytics queries.

## Project structure

```
campushire/
  backend/
    config/db.js       # mysql2 connection pool
    controllers/        # auth, departments, companies, drives, applications, placements, students, analytics
    middleware/         # JWT auth, role guard, error handling
    routes/
    sql/
      schema.sql        # 9-table normalized schema
      migrate.js         # creates DB + applies schema
      seed.js             # demo departments/companies/students/drives/applications
    server.js
  frontend/
    src/
      pages/            # Login, Register, Student/Recruiter/Admin dashboards, Students, ManageDrives
      components/, context/, api/
  reports/
    generate_reports.py # placement summary, drive shortlists, weekly volume -> CSV
    db.py
```

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env      # set DB credentials
npm install
npm run migrate            # creates the database and applies schema.sql
npm run seed                 # demo data
npm run dev
```

API runs on `http://localhost:5002`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:5175` (proxies `/api` to the backend).

### Demo accounts (after seeding)

| Role      | Email                          | Password    |
|-----------|----------------------------------|-------------|
| Admin     | admin@campushire.io              | password123 |
| Recruiter | recruiter@campushire.io          | password123 |
| Student   | student1@campushire.io           | password123 |

### 3. Reporting scripts

```bash
cd reports
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # same DB credentials as backend
python3 generate_reports.py
```

See [`reports/README.md`](reports/README.md) for report details.

## API overview

| Resource      | Endpoints |
|---------------|-----------|
| Auth          | register (student), login, get profile |
| Departments   | list, create |
| Companies     | list, create |
| Drives        | list, get by id, create, update status, eligible-students, per-drive applications |
| Applications  | apply (eligibility-enforced), my applications, update status |
| Placements    | create, list, update status |
| Students      | search/list, get by id |
| Analytics     | summary, placement-by-department, package-distribution, drive-funnel |
