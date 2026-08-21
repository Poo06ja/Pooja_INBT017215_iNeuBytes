/* ============================================================
   MediFlow — data.js
   Client-side data layer. Simulates a backend + database using
   localStorage so the whole app runs in a static browser context
   with no server required. Every function here mirrors what a
   real REST endpoint would do (see /server/server.js for a real
   zero-dependency Node.js implementation of the same API).
   ============================================================ */

const DB_KEYS = {
  users: "mf_users",
  departments: "mf_departments",
  appointments: "mf_appointments",
  notifications: "mf_notifications",
  session: "mf_session",
};

const DB = {
  read(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch (e) {
      return [];
    }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

function uid(prefix) {
  return (
    prefix +
    "_" +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 7)
  );
}

/* ---------------- Password hashing (demo-grade) ----------------
   Uses SubtleCrypto SHA-256 with a per-user salt. This is a client
   -side demo; a production system must hash server-side (see
   server/server.js which uses Node's crypto.scrypt). */
async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const data = enc.encode(salt + ":" + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
function makeSalt() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/* ---------------- Seed data ---------------- */
async function seedIfEmpty() {
  const users = DB.read(DB_KEYS.users);
  if (users.length) return;

  const departments = [
    { id: uid("dep"), name: "Cardiology", description: "Heart & vascular care.", createdAt: Date.now() },
    { id: uid("dep"), name: "General Medicine", description: "Primary & preventive care.", createdAt: Date.now() },
    { id: uid("dep"), name: "Orthopedics", description: "Bones, joints & mobility.", createdAt: Date.now() },
    { id: uid("dep"), name: "Pediatrics", description: "Care for infants & children.", createdAt: Date.now() },
  ];
  DB.write(DB_KEYS.departments, departments);

  const seedUsers = [
    { name: "Asha Rao", email: "admin@mediflow.test", role: "admin", phone: "9900011122", password: "Admin@123" },
    { name: "Dr. Kavya Iyer", email: "kavya.doctor@mediflow.test", role: "doctor", phone: "9900022233", password: "Doctor@123", departmentId: departments[0].id },
    { name: "Dr. Rohan Mehta", email: "rohan.doctor@mediflow.test", role: "doctor", phone: "9900033344", password: "Doctor@123", departmentId: departments[1].id },
    { name: "Pooja B S", email: "pooja.patient@mediflow.test", role: "patient", phone: "9900044455", password: "Patient@123" },
  ];

  const users2 = [];
  for (const u of seedUsers) {
    const salt = makeSalt();
    const passwordHash = await hashPassword(u.password, salt);
    users2.push({
      id: uid("usr"),
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      departmentId: u.departmentId || null,
      salt,
      passwordHash,
      photo: null,
      createdAt: Date.now(),
    });
  }
  DB.write(DB_KEYS.users, users2);

  const patient = users2.find((u) => u.role === "patient");
  const docA = users2.find((u) => u.email.includes("kavya"));
  const docB = users2.find((u) => u.email.includes("rohan"));
  const today = new Date();
  const inDays = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const appts = [
    { id: uid("apt"), patientId: patient.id, doctorId: docA.id, departmentId: departments[0].id, date: inDays(2), time: "10:30", status: "confirmed", reason: "Routine cardiac checkup", notes: "", createdAt: Date.now() },
    { id: uid("apt"), patientId: patient.id, doctorId: docB.id, departmentId: departments[1].id, date: inDays(-3), time: "09:00", status: "completed", reason: "Fever & fatigue", notes: "Prescribed rest and fluids.", createdAt: Date.now() },
    { id: uid("apt"), patientId: patient.id, doctorId: docA.id, departmentId: departments[0].id, date: inDays(6), time: "15:00", status: "pending", reason: "Follow-up ECG", notes: "", createdAt: Date.now() },
  ];
  DB.write(DB_KEYS.appointments, appts);

  DB.write(DB_KEYS.notifications, [
    { id: uid("ntf"), userId: patient.id, message: "Your appointment with Dr. Kavya Iyer is confirmed for " + appts[0].date + ".", read: false, createdAt: Date.now() },
    { id: uid("ntf"), userId: docA.id, message: "New appointment request from Pooja B S.", read: false, createdAt: Date.now() },
  ]);
}

/* ---------------- Users ---------------- */
const Users = {
  all() { return DB.read(DB_KEYS.users); },
  byId(id) { return this.all().find((u) => u.id === id); },
  byEmail(email) { return this.all().find((u) => u.email.toLowerCase() === String(email).toLowerCase()); },
  save(user) {
    const list = this.all();
    const idx = list.findIndex((u) => u.id === user.id);
    if (idx >= 0) list[idx] = user; else list.push(user);
    DB.write(DB_KEYS.users, list);
    return user;
  },
  remove(id) {
    DB.write(DB_KEYS.users, this.all().filter((u) => u.id !== id));
  },
  doctors() { return this.all().filter((u) => u.role === "doctor"); },
  patients() { return this.all().filter((u) => u.role === "patient"); },
};

/* ---------------- Departments ---------------- */
const Departments = {
  all() { return DB.read(DB_KEYS.departments); },
  byId(id) { return this.all().find((d) => d.id === id); },
  save(dep) {
    const list = this.all();
    const idx = list.findIndex((d) => d.id === dep.id);
    if (idx >= 0) list[idx] = dep; else list.push(dep);
    DB.write(DB_KEYS.departments, list);
    return dep;
  },
  remove(id) {
    DB.write(DB_KEYS.departments, this.all().filter((d) => d.id !== id));
  },
  doctorCount(depId) {
    return Users.doctors().filter((d) => d.departmentId === depId).length;
  },
};

/* ---------------- Appointments ---------------- */
const Appointments = {
  all() { return DB.read(DB_KEYS.appointments); },
  byId(id) { return this.all().find((a) => a.id === id); },
  save(appt) {
    const list = this.all();
    const idx = list.findIndex((a) => a.id === appt.id);
    if (idx >= 0) list[idx] = appt; else list.push(appt);
    DB.write(DB_KEYS.appointments, list);
    return appt;
  },
  remove(id) {
    DB.write(DB_KEYS.appointments, this.all().filter((a) => a.id !== id));
  },
  forPatient(patientId) { return this.all().filter((a) => a.patientId === patientId).sort((a,b)=>b.date.localeCompare(a.date)); },
  forDoctor(doctorId) { return this.all().filter((a) => a.doctorId === doctorId).sort((a,b)=>b.date.localeCompare(a.date)); },
};

/* ---------------- Notifications ---------------- */
const Notifications = {
  all() { return DB.read(DB_KEYS.notifications); },
  forUser(userId) { return this.all().filter((n) => n.userId === userId).sort((a,b)=>b.createdAt-a.createdAt); },
  push(userId, message) {
    const list = this.all();
    list.push({ id: uid("ntf"), userId, message, read: false, createdAt: Date.now() });
    DB.write(DB_KEYS.notifications, list);
  },
  markRead(id) {
    const list = this.all();
    const n = list.find((x) => x.id === id);
    if (n) n.read = true;
    DB.write(DB_KEYS.notifications, list);
  },
  markAllRead(userId) {
    const list = this.all();
    list.forEach((n) => { if (n.userId === userId) n.read = true; });
    DB.write(DB_KEYS.notifications, list);
  },
};

/* ---------------- Session / Auth ---------------- */
const Session = {
  get() {
    try { return JSON.parse(localStorage.getItem(DB_KEYS.session)); } catch (e) { return null; }
  },
  set(userId) {
    localStorage.setItem(DB_KEYS.session, JSON.stringify({ userId, token: uid("tok"), loggedInAt: Date.now() }));
  },
  clear() { localStorage.removeItem(DB_KEYS.session); },
  currentUser() {
    const s = this.get();
    if (!s) return null;
    return Users.byId(s.userId) || null;
  },
};

const Auth = {
  async register({ name, email, password, role, phone, departmentId }) {
    if (Users.byEmail(email)) throw new Error("An account with this email already exists.");
    const salt = makeSalt();
    const passwordHash = await hashPassword(password, salt);
    const user = {
      id: uid("usr"), name, email, role, phone: phone || "",
      departmentId: role === "doctor" ? departmentId || null : null,
      salt, passwordHash, photo: null, createdAt: Date.now(),
    };
    Users.save(user);
    Notifications.push(user.id, "Welcome to MediFlow, " + name.split(" ")[0] + "! Your " + role + " account is ready.");
    return user;
  },
  async login(email, password) {
    const user = Users.byEmail(email);
    if (!user) throw new Error("No account found with that email.");
    const hash = await hashPassword(password, user.salt);
    if (hash !== user.passwordHash) throw new Error("Incorrect password.");
    Session.set(user.id);
    return user;
  },
  logout() { Session.clear(); },
  requireRole(roles) {
    const user = Session.currentUser();
    if (!user || (roles && !roles.includes(user.role))) {
      window.location.href = "login.html";
      return null;
    }
    return user;
  },
};

/* ---------------- CSV export util ---------------- */
function exportCSV(filename, rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
