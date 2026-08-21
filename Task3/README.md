# MediCore Admin — Healthcare Management Dashboard

Task 3 submission: a responsive Healthcare Management Dashboard built with
plain HTML, CSS and JavaScript. Administrators can monitor and manage
doctors, patients, appointments and departments through one interface, with
all data persisted in the browser via `localStorage`.

## How to run

No build step or server required.

1. Unzip the project.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox).
3. Sample data is seeded automatically on first load.

## Project structure

```
hms/
├── index.html            Dashboard home (stats, recent activity, reports)
├── doctors.html           Doctor management (CRUD)
├── patients.html          Patient management (CRUD)
├── appointments.html      Appointment management (CRUD, status workflow)
├── departments.html       Department management (CRUD)
├── css/
│   └── style.css          Design system, layout, responsive rules
└── js/
    ├── storage.js          localStorage CRUD helpers + seed data
    ├── app.js               Sidebar, toasts, modals, shared utilities
    ├── dashboard.js         Dashboard home logic
    ├── doctors.js            Doctor management logic
    ├── patients.js           Patient management logic
    ├── appointments.js       Appointment management logic
    └── departments.js        Department management logic
```

## Features implemented

**Admin Dashboard** — dashboard home, statistics cards (doctors, patients,
appointments, departments), sidebar navigation, top navigation bar, user
profile section.

**Doctor / Patient / Department Management** — view, add, edit, delete and
search records; status and department filters.

**Appointment Management** — book, view, search, filter by status/department,
and update appointment status inline; status recorded as Scheduled, Pending,
Completed or Cancelled.

**Reports** — total doctors, total patients, total appointments, department
headcounts, and an appointment status breakdown chart.

**Responsive design** — mobile, tablet and desktop breakpoints; the sidebar
collapses into a toggleable drawer and tables reflow into stacked cards on
small screens.

**Functionality (JavaScript)** — CRUD operations backed by `localStorage`,
search, filtering, dynamic dashboard statistics, table rendering and client-
side form validation on every Add/Edit form.

## Data model

Data is stored under four `localStorage` keys (`hms_doctors`, `hms_patients`,
`hms_departments`, `hms_appointments`), each an array of plain objects with an
auto-incrementing `id` (e.g. `DOC001`, `PAT001`, `DPT001`, `APT001`).
Appointments and doctors reference departments by `departmentId`; appointments
reference patients and doctors by `patientId` / `doctorId`.

Use the **Reset Sample Data** button on the dashboard to restore the original
seed data at any time.

## Notes for graders

- All CRUD actions show a confirmation dialog before delete and a toast
  notification after every save/update/delete.
- Departments with doctors still assigned cannot be deleted until those
  doctors are reassigned or removed, to keep referential integrity.
- Everything runs client-side; no backend or external API is required.
