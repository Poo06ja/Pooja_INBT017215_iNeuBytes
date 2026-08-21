/* ============================================================
   MediFlow — app.js
   Shared shell: sidebar nav, topbar, toasts. Included on every
   dashboard-style page after data.js and before the page script.
   ============================================================ */

const NAV_ITEMS = {
  patient: [
    { href: "patient-dashboard.html", label: "Dashboard", ic: "🏠" },
    { href: "appointments.html", label: "Appointments", ic: "📅" },
    { href: "departments.html", label: "Departments", ic: "🏥" },
    { href: "profile.html", label: "Profile", ic: "👤" },
    { href: "contact.html", label: "Contact", ic: "✉️" },
  ],
  doctor: [
    { href: "doctor-dashboard.html", label: "Dashboard", ic: "🏠" },
    { href: "appointments.html", label: "Appointments", ic: "📅" },
    { href: "profile.html", label: "Profile", ic: "👤" },
    { href: "contact.html", label: "Contact", ic: "✉️" },
  ],
  admin: [
    { href: "admin-dashboard.html", label: "Dashboard", ic: "🏠" },
    { href: "appointments.html", label: "Appointments", ic: "📅" },
    { href: "departments.html", label: "Departments", ic: "🏥" },
    { href: "users.html", label: "Doctors & Patients", ic: "👥" },
    { href: "profile.html", label: "Profile", ic: "👤" },
    { href: "contact.html", label: "Contact", ic: "✉️" },
  ],
};

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

function renderShell(user, activeHref, pageTitle, pageSub) {
  const items = NAV_ITEMS[user.role] || [];
  const shell = document.getElementById("app-shell");
  const unread = Notifications.forUser(user.id).filter((n) => !n.read).length;

  shell.innerHTML = `
    <aside class="sidebar">
      <div class="brand"><span class="dot"></span>MediFlow</div>
      <nav>
        ${items.map((it) => `
          <a class="side-link ${it.href === activeHref ? "active" : ""}" href="${it.href}">
            <span class="ic">${it.ic}</span> ${it.label}
          </a>`).join("")}
      </nav>
      <div class="side-foot">
        <div class="side-user">
          <div class="avatar">${initials(user.name)}</div>
          <div class="who"><b>${user.name}</b><span>${user.role[0].toUpperCase() + user.role.slice(1)}</span></div>
        </div>
        <button class="btn btn-ghost btn-block" id="logoutBtn" style="margin-top:8px;color:#C6D0DA;">↩ Log out</button>
      </div>
    </aside>
    <div class="main">
      <div class="topbar">
        <div>
          <h2>${pageTitle}</h2>
          ${pageSub ? `<div class="sub">${pageSub}</div>` : ""}
        </div>
        <div style="display:flex;gap:12px;align-items:center;">
          <button class="notif-btn" id="notifBtn" title="Notifications">
            🔔${unread ? `<span class="notif-dot"></span>` : ""}
          </button>
        </div>
      </div>
      <div id="notifPanel" class="card" style="display:none;margin-bottom:20px;"></div>
      <div id="page-content"></div>
    </div>
  `;

  document.getElementById("logoutBtn").addEventListener("click", () => {
    Auth.logout();
    window.location.href = "../index.html".includes("//") ? "index.html" : "index.html";
  });

  document.getElementById("notifBtn").addEventListener("click", () => {
    const panel = document.getElementById("notifPanel");
    const isOpen = panel.style.display === "block";
    if (isOpen) { panel.style.display = "none"; return; }
    const list = Notifications.forUser(user.id);
    panel.innerHTML = `
      <div class="flex-between"><h3 style="margin:0;">Notifications</h3>
        <button class="btn btn-ghost btn-sm" id="markAllRead">Mark all read</button>
      </div>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
        ${list.length ? list.slice(0, 8).map((n) => `
          <div style="padding:10px 12px;border-radius:10px;background:${n.read ? "var(--bg)" : "var(--teal-light)"};font-size:.86rem;">
            ${n.message}
            <div class="text-faint" style="margin-top:4px;">${new Date(n.createdAt).toLocaleString()}</div>
          </div>`).join("") : `<div class="text-faint">You're all caught up — no notifications yet.</div>`}
      </div>`;
    panel.style.display = "block";
    const markAll = document.getElementById("markAllRead");
    if (markAll) markAll.addEventListener("click", () => {
      Notifications.markAllRead(user.id);
      document.getElementById("notifBtn").click();
      document.getElementById("notifBtn").click();
    });
  });
}

function toast(message) {
  let stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openModal(html) {
  let overlay = document.getElementById("mfModalOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "mfModalOverlay";
    overlay.className = "modal-overlay";
    overlay.innerHTML = `<div class="modal" id="mfModal"></div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
  }
  document.getElementById("mfModal").innerHTML = html;
  overlay.classList.add("show");
}
function closeModal() {
  const overlay = document.getElementById("mfModalOverlay");
  if (overlay) overlay.classList.remove("show");
}

function statusBadge(status) {
  const map = { pending: "badge-pending", confirmed: "badge-confirmed", completed: "badge-completed", cancelled: "badge-cancelled" };
  return `<span class="badge ${map[status] || ""}">${status}</span>`;
}

function flowStrip(status) {
  const stages = ["pending", "confirmed", "completed"];
  if (status === "cancelled") {
    return `<div class="flow-strip"><div class="fs-node active"><div class="fs-line"></div><div class="fs-dot" style="background:var(--danger);box-shadow:0 0 0 2px var(--danger);"></div><div class="fs-label">Cancelled</div></div></div>`;
  }
  const idx = stages.indexOf(status);
  return `<div class="flow-strip">${stages.map((s, i) => `
    <div class="fs-node ${i < idx ? "done" : i === idx ? "active" : ""}">
      <div class="fs-line"></div><div class="fs-dot"></div>
      <div class="fs-label">${s}</div>
    </div>`).join("")}</div>`;
}
