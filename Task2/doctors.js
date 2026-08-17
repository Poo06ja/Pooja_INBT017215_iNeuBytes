document.addEventListener("DOMContentLoaded", () => {
  mountChrome("doctors");

  const grid = document.getElementById("doctorGrid");
  const filtersWrap = document.getElementById("deptFilters");
  const searchInput = document.getElementById("searchInput");
  const resultCount = document.getElementById("resultCount");

  let activeDept = getQueryParam("department") || "All";
  let query = "";

  function renderFilters() {
    const chips = ["All", ...DEPARTMENTS];
    filtersWrap.innerHTML = chips
      .map(
        (dept) => `
        <button type="button" class="pill${dept === activeDept ? " active" : ""}" data-dept="${dept}">
          ${dept}
        </button>`
      )
      .join("");

    filtersWrap.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDept = btn.dataset.dept;
        renderFilters();
        renderGrid();
      });
    });
  }

  function renderGrid() {
    let list = DOCTORS.filter((d) =>
      activeDept === "All" ? true : d.department === activeDept
    );

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q)
      );
    }

    resultCount.textContent = `${list.length} doctor${list.length === 1 ? "" : "s"} found`;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        No doctors match your search. Try a different name or department.
      </div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (d) => `
      <article class="doctor-card">
        <div class="doctor-card-top">
          <div class="avatar avatar-lg">${d.initials}</div>
          <div>
            <h3 class="doctor-name">${d.name}</h3>
            <span class="doctor-dept">${d.department}</span>
          </div>
        </div>
        <div class="doctor-meta">
          <span><strong>${d.experience}</strong> yrs exp.</span>
          <span><strong>${formatCurrency(d.fee)}</strong> fee</span>
          <span><strong>${d.rating}</strong>★ rating</span>
        </div>
        <p style="font-size:0.88rem; margin-bottom:4px;">${d.bio}</p>
        <div class="doctor-card-actions">
          <a class="btn btn-ghost" href="doctor-profile.html?id=${d.id}">View profile</a>
          <a class="btn btn-primary" href="booking.html?id=${d.id}">Book now</a>
        </div>
      </article>`
      )
      .join("");
  }

  searchInput.addEventListener("input", (e) => {
    query = e.target.value;
    renderGrid();
  });

  renderFilters();
  renderGrid();
});
