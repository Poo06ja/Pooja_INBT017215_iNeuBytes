document.addEventListener("DOMContentLoaded", () => {
  mountChrome("summary");

  const confirmationMount = document.getElementById("confirmationMount");
  const historyMount = document.getElementById("historyMount");
  const confirmId = getQueryParam("confirm");

  function renderConfirmation() {
    if (!confirmId) return;
    const appointment = getAppointments().find((a) => a.id === confirmId);
    if (!appointment) return;

    confirmationMount.innerHTML = `
      <div class="confirm-card" style="margin-bottom:44px;">
        <div class="confirm-icon">&#10003;</div>
        <h2>Appointment confirmed</h2>
        <p>You're booked with <strong>${appointment.doctorName}</strong> (${appointment.department})
        on <strong>${formatDate(appointment.date)}</strong> at <strong>${appointment.slot}</strong>.</p>
        <p class="confirm-id">Booking reference: ${appointment.id}</p>
        <p style="font-size:0.85rem;">A summary has been added to your appointment history below. Please arrive 10 minutes early.</p>
      </div>
    `;
  }

  function renderHistory() {
    const appointments = getAppointments();

    if (appointments.length === 0) {
      historyMount.innerHTML = `
        <div class="empty-state">
          <h3>No appointments yet</h3>
          <p>Once you book a visit, it will show up here so you can track it anytime.</p>
          <a class="btn btn-primary" href="doctors.html">Find a doctor</a>
        </div>`;
      return;
    }

    historyMount.innerHTML = `
      <div class="history-table-wrap">
        <table class="history-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Doctor</th>
              <th>Department</th>
              <th>Date &amp; time</th>
              <th>Fee</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody id="historyBody"></tbody>
        </table>
      </div>
    `;

    const body = document.getElementById("historyBody");
    body.innerHTML = appointments
      .map((a) => {
        const badgeClass = a.status === "Cancelled" ? "badge-cancelled" : "badge-confirmed";
        const canCancel = a.status !== "Cancelled";
        return `
        <tr>
          <td>${a.id}</td>
          <td>${a.doctorName}</td>
          <td>${a.department}</td>
          <td>${formatDate(a.date)} &middot; ${a.slot}</td>
          <td>${formatCurrency(a.fee)}</td>
          <td><span class="pill-tag ${badgeClass}">${a.status}</span></td>
          <td>${canCancel ? `<span class="cancel-link" data-id="${a.id}">Cancel</span>` : ""}</td>
        </tr>`;
      })
      .join("");

    body.querySelectorAll(".cancel-link").forEach((el) => {
      el.addEventListener("click", () => {
        cancelAppointment(el.dataset.id);
        toast("Appointment cancelled.");
        renderHistory();
      });
    });
  }

  renderConfirmation();
  renderHistory();
});
