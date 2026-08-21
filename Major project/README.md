# MediFlow — Healthcare / Clinic Management System

Major project for the iNeuBytes Internship (Course ID: WBINB20726).
A complete Healthcare & Clinic Management System that lets **patients** book
appointments, **doctors** manage consultations, and **administrators**
run the clinic — with responsive design, role-based access, and a
department/appointment workflow end to end.

## ✨ Features

- **Authentication** — registration & login with separate roles (Patient,
  Doctor, Admin), salted + hashed passwords, session handling.
- **Patient dashboard** — book/reschedule/cancel appointments, view visit
  history, see a live status pipeline for each visit.
- **Doctor dashboard** — today's schedule, confirm/complete appointments,
  patient history.
- **Admin dashboard** — clinic-wide stats, appointments-by-department and
  status-breakdown charts, CSV export.
- **Department management** — create/edit/delete departments, see doctor
  staffing per department.
- **Doctor & patient management** — admin can add doctors, assign them to
  departments, and review the patient roster.
- **Profile management** — update details, change password.
- **Notifications** — in-app notification bell for appointment updates.
- **Responsive, accessible UI** — mobile-friendly layout, visible focus
  states, reduced-motion support.

## 🗂 Project structure

```
clinic-management-system/
├── index.html               Home / landing page
├── login.html                Login page
├── register.html              Registration page (role picker)
├── patient-dashboard.html      Patient dashboard
├── doctor-dashboard.html       Doctor dashboard
├── admin-dashboard.html        Admin dashboard + analytics charts
├── appointments.html           Book / manage appointments (role-adaptive)
├── departments.html            Department directory & admin CRUD
├── users.html                  Admin: manage doctors & patients
├── profile.html                 Profile & password management
├── contact.html                 Help & support / contact form
├── css/style.css                Design system + all page styles
├── js/data.js                   Data layer (client-side "database" + auth)
├── js/app.js                    Shared dashboard shell (sidebar, toasts, modals)
├── server/server.js             Optional zero-dependency Node.js REST API
├── server/db.json               Created automatically on first run of the server
├── package.json
└── README.md
```

## ▶️ Running the app

### Option A — Frontend only (no install needed)
The whole app runs client-side, using the browser's `localStorage` as its
database (see `js/data.js`). This is the fastest way to try it:

1. Open `index.html` directly in a browser, **or** serve the folder with
   any static server, e.g. `npx serve .` or `python3 -m http.server`.
2. Go to **Register** to create an account, or use one of the seeded demo
   accounts below.

Data is seeded automatically on first load (departments, two doctors, and
sample appointments), so the dashboards are populated immediately.

### Option B — With the Node.js backend
`server/server.js` is a **zero-dependency** Node.js REST API (only uses
`http`, `fs`, `crypto`, `url` from the standard library — no `npm install`
required) that implements the same data model against a JSON file
database (`server/db.json`), including salted `scrypt` password hashing
and token-based sessions.

```bash
node server/server.js
# API available at http://localhost:4000/api/...
```

This is provided as a real, runnable backend reference matching the
project brief's "Backend Development (Node.js & Database)" stage; the
shipped front-end talks to `localStorage` by default for portability, and
can be pointed at these endpoints instead by swapping the calls in
`js/data.js` for `fetch()` calls to `/api/...`.

## 🔑 Demo accounts

| Role    | Email                        | Password     |
|---------|-------------------------------|--------------|
| Admin   | admin@mediflow.test           | Admin@123    |
| Doctor  | kavya.doctor@mediflow.test    | Doctor@123   |
| Doctor  | rohan.doctor@mediflow.test    | Doctor@123   |
| Patient | pooja.patient@mediflow.test   | Patient@123  |

## 🧱 Stages implemented (per project brief)

1. **Basic structure & styling** — responsive HTML/CSS for all pages.
2. **Functionality (JavaScript)** — client-side validation, dynamic
   booking, dashboard interactions, search/filtering, statistics cards,
   notifications, role-based navigation, responsive nav.
3. **Backend development** — reference Node.js REST API with role-based
   access, hashed passwords, CRUD, session management (`server/server.js`).
4. **Deployment** — the frontend is fully static and can be deployed to
   any static host (Netlify, Vercel, GitHub Pages); the backend can be
   deployed to any Node-compatible host after setting `PORT`.

## 🔒 Security notes

- Passwords are never stored in plain text: the frontend uses
  `SubtleCrypto` SHA-256 with a per-user salt for its demo-grade local
  storage, and the backend uses Node's `crypto.scrypt` — a real
  production system should always hash server-side.
- This is a teaching/demo project: there is no HTTPS, rate limiting, or
  production hardening included in `server.js`. Do not use the included
  auth as-is for a real deployment without a security review.

## 📄 License

MIT — built as an educational internship project.
