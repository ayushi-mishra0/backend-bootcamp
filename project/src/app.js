const express = require('express');

const app = express();

// ────────────────────────────────────────────────────────────
// MIDDLEWARE — functions that run on EVERY request, in order,
// before the route handler. Each one must call next() to pass
// control along (or send a response to stop the chain).
// ────────────────────────────────────────────────────────────

// Built-in: parses a JSON request body into req.body
app.use(express.json());

// Custom middleware example (this is your template for how middleware looks):
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // ← forget this and the request hangs forever
});

// ────────────────────────────────────────────────────────────
// IN-MEMORY "DATABASE" — just an array. Resets on every restart.
// That's fine for Day 1; real Postgres comes on Day 2.
// ────────────────────────────────────────────────────────────
let appointments = [
  { id: 1, patient: 'Ayushi', provider: 'Dr. Rao', time: '2026-12-01T10:00:00Z', status: 'booked' },
];
let nextId = 2;

// ────────────────────────────────────────────────────────────
// ROUTES — appointments CRUD.
// Remember Test 1: URLs are nouns, the method is the verb,
// and the STATUS CODE is how the client knows what happened.
// ────────────────────────────────────────────────────────────

// READ all  →  GET /appointments
app.get('/appointments', (req, res) => {
  res.json(appointments); // res.json() defaults to status 200
});

// READ one  →  GET /appointments/:id
app.get('/appointments/:id', (req, res) => {
  const id = Number(req.params.id);                     // params are strings → convert
  const appt = appointments.find((a) => a.id === id);
  if (!appt) {
    return res.status(404).json({ error: 'appointment not found' });
  }
  res.json(appt);
});

// CREATE  →  POST /appointments
app.post('/appointments', (req, res) => {
  const { patient, provider, time, status } = req.body ?? {};
  if (!patient || !provider || !time) {                 // minimal validation
    return res.status(400).json({ error: 'patient, provider and time are required' });
  }
  const appt = { id: nextId++, patient, provider, time, status: status ?? 'booked' };
  appointments.push(appt);
  res.status(201).json(appt);                           // 201 Created
});

// UPDATE (partial)  →  PATCH /appointments/:id
app.patch('/appointments/:id', (req, res) => {
  const id = Number(req.params.id);
  const appt = appointments.find((a) => a.id === id);
  if (!appt) {
    return res.status(404).json({ error: 'appointment not found' });
  }
  const { id: _ignore, ...changes } = req.body ?? {};   // don't let the client overwrite id
  Object.assign(appt, changes);                         // merge ONLY the sent fields
  res.json(appt);
});

// DELETE  →  DELETE /appointments/:id
app.delete('/appointments/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = appointments.findIndex((a) => a.id === id);
  if (index !== -1) {
    appointments.splice(index, 1);
  }
  res.status(204).end();                                // 204 whether it existed or not → idempotent
});

module.exports = app;
