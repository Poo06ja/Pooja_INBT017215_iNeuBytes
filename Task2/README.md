# MediBook — Doctor Appointment Booking System

A responsive, front-end-only Doctor Appointment Booking System built with plain **HTML, CSS and JavaScript** — no frameworks, no build step. Built for iNeuBytes Internship Task 2.

## Live pages

| Page | File | Purpose |
|---|---|---|
| Home | `index.html` | Hero, stats, "how it works", department shortcuts |
| Doctor Listings | `doctors.html` | Search by name, filter by department, grid of doctor cards |
| Doctor Profile | `doctor-profile.html?id=d001` | Doctor bio, education, languages, fee, available slots |
| Appointment Booking Form | `booking.html?id=d001` | Patient details + doctor/date/slot selection with validation |
| Appointment Summary / History | `summary.html` | Booking confirmation banner + full appointment history table |

## Features implemented

**User module**
- Home page, doctor listings, doctor search, department filter, doctor profile page
- Appointment booking form, appointment confirmation, appointment history (frontend)

**Doctor information**
- Name, department, experience, available time slots, consultation fee

**Appointment booking**
- Patient details, doctor selection, date selection, time slot selection, book appointment, appointment summary

**Responsive design**
- Mobile, tablet and desktop breakpoints; collapsible nav menu on small screens

**Functionality (JavaScript)**
- Doctor search (by name/department), department filtering, appointment booking, form validation (name, age, gender, 10-digit phone, email, doctor, date, time slot), dynamic appointment summary, appointments persisted with `localStorage` so history survives a page refresh

## Tech notes

- No dependencies or build tools — open `index.html` directly, or serve the folder with any static server.
- Doctor data lives in `js/doctors-data.js` and is shared by every page.
- Shared header/footer, storage helpers and formatting utilities live in `js/app.js`.
- Design tokens (color, type, spacing) are defined once as CSS custom properties at the top of `css/style.css`.
- Fonts: **Fraunces** (display) + **Work Sans** (body/UI), loaded from Google Fonts.

## Testing performed

- Verified full booking workflow end to end: search → filter → profile → book → confirmation → history.
- Checked responsiveness at mobile (375px), tablet (768px) and desktop (1280px) widths.
- Tested doctor search and department filter combinations, including empty-result states.
- Validated the booking form: empty fields, invalid phone/email, past dates, missing time slot.
- Cross-browser spot check in Chrome and Firefox.

## Project structure

```
doctor-appointment-booking/
├── index.html
├── doctors.html
├── doctor-profile.html
├── booking.html
├── summary.html
├── css/
│   └── style.css
├── js/
│   ├── doctors-data.js
│   ├── app.js
│   ├── home.js
│   ├── doctors.js
│   ├── profile.js
│   ├── booking.js
│   └── summary.js
└── README.md
```
