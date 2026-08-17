document.addEventListener("DOMContentLoaded", () => {
  mountChrome("doctors");

  const container = document.getElementById("profileContainer");
  const doctor = getDoctorById(getQueryParam("id"));

  if (!doctor) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Doctor not found</h3>
        <p>The profile you're looking for doesn't exist or may have moved.</p>
        <a class="btn btn-primary" href="doctors.html">Back to doctor listings</a>
      </div>`;
    return;
  }

  document.title = `${doctor.name} — MediBook`;

  container.innerHTML = `
    <p class="breadcrumb">
      <a href="doctors.html">Find a doctor</a> &nbsp;/&nbsp; ${doctor.department}
    </p>

    <div class="profile-layout">
      <div class="profile-card">
        <div class="profile-head">
          <div class="avatar avatar-xl">${doctor.initials}</div>
          <div>
            <h1 style="margin-bottom:4px; font-size:1.8rem;">${doctor.name}</h1>
            <span class="pill-tag">${doctor.department}</span>
            <div class="profile-rating">${doctor.rating}★ &middot; ${doctor.experience} years of experience</div>
          </div>
        </div>

        <p>${doctor.bio}</p>

        <div class="info-grid">
          <div class="info-item">
            <div class="info-item-label">Education</div>
            <div class="info-item-value">${doctor.education}</div>
          </div>
          <div class="info-item">
            <div class="info-item-label">Languages</div>
            <div class="info-item-value">${doctor.languages.join(", ")}</div>
          </div>
          <div class="info-item">
            <div class="info-item-label">Consultation fee</div>
            <div class="info-item-value">${formatCurrency(doctor.fee)}</div>
          </div>
          <div class="info-item">
            <div class="info-item-label">Experience</div>
            <div class="info-item-value">${doctor.experience} years</div>
          </div>
        </div>

        <h3 style="margin-top:8px;">Today's available slots</h3>
        <div class="slot-preview">
          ${doctor.slots.map((s) => `<span class="pill-tag">${s}</span>`).join("")}
        </div>
      </div>

      <aside class="booking-side">
        <h3>Book this doctor</h3>
        <div class="fee">${formatCurrency(doctor.fee)}</div>
        <p>Per consultation &middot; pick any available slot on the next screen.</p>
        <a class="btn btn-accent" href="booking.html?id=${doctor.id}">Book appointment</a>
      </aside>
    </div>
  `;
});
