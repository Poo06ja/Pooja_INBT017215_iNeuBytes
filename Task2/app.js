/* ----------------------------------------------------------------
   app.js
   Shared utilities used across every page: mobile nav toggle,
   localStorage-backed appointment store, formatting helpers.
------------------------------------------------------------------- */

const STORAGE_KEY = "medibook_appointments";

/* ---------- Appointment storage (localStorage) ---------- */

function getAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Could not read appointments", e);
    return [];
  }
}

function saveAppointment(appointment) {
  const all = getAppointments();
  all.unshift(appointment);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

function cancelAppointment(appointmentId) {
  const all = getAppointments().map((a) =>
    a.id === appointmentId ? { ...a, status: "Cancelled" } : a
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

function generateAppointmentId() {
  return "APT-" + Date.now().toString(36).toUpperCase();
}

/* ---------- Formatting helpers ---------- */

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function formatCurrency(amount) {
  return "\u20B9" + Number(amount).toLocaleString("en-IN");
}

function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

/* ---------- Shared chrome: header + mobile nav + footer ---------- */

function renderHeader(activePage) {
  const links = [
    { href: "index.html", label: "Home", key: "home" },
    { href: "doctors.html", label: "Find a Doctor", key: "doctors" },
    { href: "summary.html", label: "My Appointments", key: "summary" }
  ];

  const linkHtml = links
    .map(
      (l) =>
        `<a href="${l.href}" class="nav-link${
          l.key === activePage ? " active" : ""
        }">${l.label}</a>`
    )
    .join("");

  return `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand">
          <span class="brand-mark" aria-hidden="true"></span>
          MediBook
        </a>
        <nav class="site-nav" id="siteNav">${linkHtml}</nav>
        <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div>
          <span class="brand brand--footer">
            <span class="brand-mark" aria-hidden="true"></span> MediBook
          </span>
          <p class="footer-tagline">Doctor appointments, without the hold music.</p>
        </div>
        <div class="footer-meta">
          <span>Task 2 &middot; Doctor Appointment Booking System</span>
          <span>Built for the iNeuBytes internship programme</span>
        </div>
      </div>
    </footer>
  `;
}

function mountChrome(activePage) {
  const headerMount = document.getElementById("headerMount");
  const footerMount = document.getElementById("footerMount");
  if (headerMount) headerMount.innerHTML = renderHeader(activePage);
  if (footerMount) footerMount.innerHTML = renderFooter();

  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.classList.toggle("open", isOpen);
    });
  }
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function toast(message) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), 2600);
}
