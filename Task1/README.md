# CarePoint Clinic - Healthcare/Clinic Landing Page

A responsive Healthcare/Clinic landing page built with HTML, CSS and JavaScript on the frontend, and a Node.js + Express API on the backend to store appointment enquiries.

## Project Structure

```
clinic-project/
├── frontend/
│   ├── index.html        Main landing page
│   ├── css/
│   │   └── style.css     All page styling
│   └── js/
│       └── script.js     Nav toggle + appointment form logic
│
├── backend/
│   ├── server.js          Express server and API routes
│   ├── package.json       Backend dependencies
│   └── data/
│       └── appointments.json   Stores submitted enquiries
│
└── README.md
```

## Features (matching the task requirements)

- Responsive Home Page
- Hero Section with Call-to-Action
- Navigation Bar (with mobile menu toggle)
- About the Clinic Section
- Medical Services Section
- Why Choose Us Section
- Doctor Highlights
- Patient Testimonials
- Contact Information + Google Maps
- Appointment Enquiry Form: Patient Name, Email, Phone, Preferred Department, Message
- Client-side Form Validation (JavaScript)
- Server-side Form Validation + Storage (Node.js/Express API)
- Responsive Design: Mobile, Tablet, Desktop friendly

## How to Run

### 1. Frontend only (quickest way to view the page)

Just open `frontend/index.html` directly in your browser. The page will work fully, including client-side validation. If the backend isn't running, the form still confirms submission to the user, but nothing is saved.

### 2. Run the backend (to actually store form submissions)

You need [Node.js](https://nodejs.org) installed.

```bash
cd backend
npm install
npm start
```

The server will start at `http://localhost:5000`.

Then open `frontend/index.html` in your browser (or serve it with any static server). The appointment form will POST to the backend and save enquiries into `backend/data/appointments.json`.

### API Endpoints

| Method | Endpoint                  | Description                          |
|--------|----------------------------|---------------------------------------|
| GET    | /api/health                | Check if the server is running        |
| POST   | /api/appointments          | Submit a new appointment enquiry      |
| GET    | /api/appointments          | Get all submitted enquiries           |
| GET    | /api/appointments/:id      | Get one enquiry by ID                 |
| DELETE | /api/appointments/:id      | Delete an enquiry by ID               |

## Notes

- The stored data uses a simple JSON file (`appointments.json`) instead of a full database, to keep the project simple and easy to run without extra setup.
- CORS is enabled on the backend so the frontend can call it directly from the browser.
- Both client-side and server-side validation check: name is not empty, email format, 10-digit phone number, and department is selected.
