document.addEventListener("DOMContentLoaded", () => {
  mountChrome("home");

  document.getElementById("statDoctors").textContent = DOCTORS.length;
  document.getElementById("statDepts").textContent = DEPARTMENTS.length;

  const preview = document.getElementById("heroPreview");
  const featured = DOCTORS.slice(0, 3);
  preview.innerHTML =
    `<h3 style="margin-bottom:16px;">Next available today</h3>` +
    featured
      .map(
        (d) => `
        <div class="hero-panel-row">
          <div class="avatar">${d.initials}</div>
          <div style="flex:1;">
            <div class="hero-panel-title">${d.name}</div>
            <div class="hero-panel-sub">${d.department} &middot; ${d.experience} yrs experience</div>
          </div>
          <span class="pill-tag">${d.slots[0]}</span>
        </div>`
      )
      .join("");

  const deptGrid = document.getElementById("deptGrid");
  deptGrid.innerHTML = DEPARTMENTS.map((dept) => {
    const count = DOCTORS.filter((d) => d.department === dept).length;
    return `
      <a class="dept-card" href="doctors.html?department=${encodeURIComponent(dept)}">
        <div class="dept-card-name">${dept}</div>
        <div class="dept-card-count">${count} doctor${count > 1 ? "s" : ""} available</div>
      </a>`;
  }).join("");
});
