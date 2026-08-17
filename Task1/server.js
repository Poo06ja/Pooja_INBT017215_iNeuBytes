// CarePoint Clinic - Backend Server
// Simple Node.js + Express API to receive and store appointment enquiries.

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data', 'appointments.json');

app.use(cors());
app.use(express.json());

// Ensure the data file exists
function ensureDataFile() {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

function readAppointments() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw || '[]');
}

function writeAppointments(appointments) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(appointments, null, 2));
}

// Basic server-side validation (mirrors the client-side rules)
function validateAppointment(body) {
  const errors = [];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9]{10}$/;

  if (!body.name || body.name.trim() === '') {
    errors.push('Patient name is required.');
  }
  if (!body.email || !emailPattern.test(body.email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (!body.phone || !phonePattern.test(body.phone.trim())) {
    errors.push('A valid 10-digit phone number is required.');
  }
  if (!body.department || body.department.trim() === '') {
    errors.push('Preferred department is required.');
  }
  return errors;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CarePoint Clinic backend is running.' });
});

// Create a new appointment enquiry
app.post('/api/appointments', (req, res) => {
  const errors = validateAppointment(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  const appointments = readAppointments();

  const newAppointment = {
    id: Date.now().toString(),
    name: req.body.name.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    department: req.body.department.trim(),
    message: (req.body.message || '').trim(),
    submittedAt: new Date().toISOString()
  };

  appointments.push(newAppointment);
  writeAppointments(appointments);

  res.status(201).json({ success: true, message: 'Appointment enquiry received.', data: newAppointment });
});

// Get all appointment enquiries (for clinic staff / admin use)
app.get('/api/appointments', (req, res) => {
  const appointments = readAppointments();
  res.json({ success: true, count: appointments.length, data: appointments });
});

// Get a single appointment enquiry by id
app.get('/api/appointments/:id', (req, res) => {
  const appointments = readAppointments();
  const appointment = appointments.find(a => a.id === req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  res.json({ success: true, data: appointment });
});

// Delete an appointment enquiry by id
app.delete('/api/appointments/:id', (req, res) => {
  const appointments = readAppointments();
  const filtered = appointments.filter(a => a.id !== req.params.id);
  if (filtered.length === appointments.length) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  writeAppointments(filtered);
  res.json({ success: true, message: 'Appointment deleted.' });
});

app.listen(PORT, () => {
  console.log(`CarePoint Clinic backend running at http://localhost:${PORT}`);
});
