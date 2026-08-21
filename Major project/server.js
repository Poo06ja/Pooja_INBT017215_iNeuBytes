/**
 * MediFlow — server.js
 * A zero-dependency Node.js backend (uses only core modules: http,
 * fs, crypto, url) implementing a REST API backed by a JSON file
 * "database". This mirrors the data model used by the static
 * front-end (js/data.js) so the app can be pointed at a real
 * server instead of localStorage.
 *
 * Run:   node server.js
 * Then:  API is available at http://localhost:4000/api/...
 *
 * NOTE: this is a reference/teaching backend for the internship
 * project brief — good practices (hashed + salted passwords,
 * session tokens, role checks) are implemented, but for production
 * use a real database and a framework like Express with proper
 * validation, rate limiting and HTTPS.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, "db.json");

/* ---------------- tiny JSON file database ---------------- */
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = { users: [], departments: [], appointments: [], notifications: [], sessions: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function uid(prefix) {
  return prefix + "_" + Date.now().toString(36) + crypto.randomBytes(3).toString("hex");
}

/* ---------------- password hashing (scrypt) ---------------- */
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}
function makeSalt() {
  return crypto.randomBytes(8).toString("hex");
}

/* ---------------- seed default data on first run ---------------- */
function ensureSeed() {
  const db = loadDB();
  if (db.users.length) return;

  const departments = [
    { id: uid("dep"), name: "Cardiology", description: "Heart & vascular care." },
    { id: uid("dep"), name: "General Medicine", description: "Primary & preventive care." },
    { id: uid("dep"), name: "Orthopedics", description: "Bones, joints & mobility." },
  ];
  db.departments = departments;

  const mkUser = (name, email, role, password, departmentId) => {
    const salt = makeSalt();
    return {
      id: uid("usr"), name, email, role, phone: "",
      departmentId: departmentId || null,
      salt, passwordHash: hashPassword(password, salt),
      createdAt: Date.now(),
    };
  };
  db.users = [
    mkUser("Asha Rao", "admin@mediflow.test", "admin", "Admin@123"),
    mkUser("Dr. Kavya Iyer", "kavya.doctor@mediflow.test", "doctor", "Doctor@123", departments[0].id),
    mkUser("Pooja B S", "pooja.patient@mediflow.test", "patient", "Patient@123"),
  ];
  db.appointments = [];
  db.notifications = [];
  db.sessions = [];
  saveDB(db);
}
ensureSeed();

/* ---------------- helpers ---------------- */
function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { resolve({}); }
    });
  });
}
function currentUser(req, db) {
  const auth = req.headers["authorization"] || "";
  const token = auth.replace("Bearer ", "");
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) || null;
}
function publicUser(u) {
  if (!u) return null;
  const { passwordHash, salt, ...rest } = u;
  return rest;
}

/* ---------------- route table ---------------- */
const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const url = new URL(req.url, `http://${req.headers.host}`);
  const parts = url.pathname.split("/").filter(Boolean); // ["api", "resource", ":id"]
  const db = loadDB();

  if (parts[0] !== "api") return send(res, 404, { error: "Not found" });
  const resource = parts[1];
  const id = parts[2];
  const body = ["POST", "PUT"].includes(req.method) ? await readBody(req) : {};

  try {
    /* ---- auth ---- */
    if (resource === "register" && req.method === "POST") {
      if (db.users.some((u) => u.email.toLowerCase() === String(body.email).toLowerCase()))
        return send(res, 400, { error: "An account with this email already exists." });
      const salt = makeSalt();
      const user = {
        id: uid("usr"), name: body.name, email: body.email, role: body.role || "patient",
        phone: body.phone || "", departmentId: body.role === "doctor" ? body.departmentId || null : null,
        salt, passwordHash: hashPassword(body.password, salt), createdAt: Date.now(),
      };
      db.users.push(user);
      saveDB(db);
      return send(res, 201, { user: publicUser(user) });
    }

    if (resource === "login" && req.method === "POST") {
      const user = db.users.find((u) => u.email.toLowerCase() === String(body.email).toLowerCase());
      if (!user || hashPassword(body.password, user.salt) !== user.passwordHash)
        return send(res, 401, { error: "Invalid email or password." });
      const token = uid("tok");
      db.sessions.push({ token, userId: user.id, createdAt: Date.now() });
      saveDB(db);
      return send(res, 200, { token, user: publicUser(user) });
    }

    if (resource === "logout" && req.method === "POST") {
      const auth = req.headers["authorization"] || "";
      db.sessions = db.sessions.filter((s) => s.token !== auth.replace("Bearer ", ""));
      saveDB(db);
      return send(res, 200, { ok: true });
    }

    // Departments are viewable without auth (needed by the registration
    // page, which lets a new doctor pick a department before logging in).
    if (resource === "departments" && req.method === "GET") {
      return send(res, 200, db.departments);
    }

    const me = currentUser(req, db);
    if (["users", "departments", "appointments", "notifications"].includes(resource) && !me) {
      return send(res, 401, { error: "Authentication required." });
    }

    /* ---- users ---- */
    if (resource === "users") {
      if (req.method === "GET" && !id) return send(res, 200, db.users.map(publicUser));
      if (req.method === "GET" && id) return send(res, 200, publicUser(db.users.find((u) => u.id === id)));
      if (req.method === "PUT" && id) {
        const idx = db.users.findIndex((u) => u.id === id);
        if (idx < 0) return send(res, 404, { error: "Not found" });
        if (me.role !== "admin" && me.id !== id) return send(res, 403, { error: "Forbidden" });
        db.users[idx] = { ...db.users[idx], ...body, id, passwordHash: db.users[idx].passwordHash, salt: db.users[idx].salt };
        saveDB(db);
        return send(res, 200, publicUser(db.users[idx]));
      }
      if (req.method === "DELETE" && id) {
        if (me.role !== "admin") return send(res, 403, { error: "Forbidden" });
        db.users = db.users.filter((u) => u.id !== id);
        saveDB(db);
        return send(res, 200, { ok: true });
      }
    }

    /* ---- departments ---- */
    if (resource === "departments") {
      if (req.method === "GET") return send(res, 200, db.departments);
      if (req.method === "POST") {
        if (me.role !== "admin") return send(res, 403, { error: "Forbidden" });
        const dep = { id: uid("dep"), name: body.name, description: body.description || "" };
        db.departments.push(dep); saveDB(db);
        return send(res, 201, dep);
      }
      if (req.method === "PUT" && id) {
        if (me.role !== "admin") return send(res, 403, { error: "Forbidden" });
        const idx = db.departments.findIndex((d) => d.id === id);
        if (idx < 0) return send(res, 404, { error: "Not found" });
        db.departments[idx] = { ...db.departments[idx], ...body, id };
        saveDB(db);
        return send(res, 200, db.departments[idx]);
      }
      if (req.method === "DELETE" && id) {
        if (me.role !== "admin") return send(res, 403, { error: "Forbidden" });
        db.departments = db.departments.filter((d) => d.id !== id);
        saveDB(db);
        return send(res, 200, { ok: true });
      }
    }

    /* ---- appointments ---- */
    if (resource === "appointments") {
      if (req.method === "GET") {
        let list = db.appointments;
        if (me.role === "patient") list = list.filter((a) => a.patientId === me.id);
        if (me.role === "doctor") list = list.filter((a) => a.doctorId === me.id);
        return send(res, 200, list);
      }
      if (req.method === "POST") {
        const appt = {
          id: uid("apt"), patientId: me.role === "patient" ? me.id : body.patientId,
          doctorId: body.doctorId, departmentId: body.departmentId, date: body.date,
          time: body.time, status: "pending", reason: body.reason || "", notes: "",
          createdAt: Date.now(),
        };
        db.appointments.push(appt);
        db.notifications.push({ id: uid("ntf"), userId: appt.doctorId, message: `New appointment request.`, read: false, createdAt: Date.now() });
        saveDB(db);
        return send(res, 201, appt);
      }
      if (req.method === "PUT" && id) {
        const idx = db.appointments.findIndex((a) => a.id === id);
        if (idx < 0) return send(res, 404, { error: "Not found" });
        const appt = db.appointments[idx];
        const allowed = me.role === "admin" || me.id === appt.doctorId || me.id === appt.patientId;
        if (!allowed) return send(res, 403, { error: "Forbidden" });
        db.appointments[idx] = { ...appt, ...body, id };
        saveDB(db);
        return send(res, 200, db.appointments[idx]);
      }
    }

    /* ---- notifications ---- */
    if (resource === "notifications" && req.method === "GET") {
      return send(res, 200, db.notifications.filter((n) => n.userId === me.id));
    }

    return send(res, 404, { error: "Unknown route" });
  } catch (err) {
    return send(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`MediFlow API listening on http://localhost:${PORT}`);
});
