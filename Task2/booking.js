document.addEventListener("DOMContentLoaded", () => {
  mountChrome("doctors");

  const form = document.getElementById("bookingForm");
  const doctorSelect = document.getElementById("doctorSelect");
  const dateInput = document.getElementById("appointmentDate");
  const slotWrap = document.getElementById("slotOptions");
  const feeSummary = document.getElementById("feeSummary");
  const breadcrumb = document.getElementById("breadcrumb");

  let selectedSlot = null;

  // Populate doctor dropdown
  doctorSelect.innerHTML =
    `<option value="">Select a doctor</option>` +
    DOCTORS.map(
      (d) => `<option value="${d.id}">${d.name} — ${d.department}</option>`
    ).join("");

  const preselectId = getQueryParam("id");
  if (preselectId && getDoctorById(preselectId)) {
    doctorSelect.value = preselectId;
  }

  dateInput.min = todayISO();
  dateInput.value = todayISO();

  function currentDoctor() {
    return getDoctorById(doctorSelect.value);
  }

  function renderBreadcrumb() {
    const d = currentDoctor();
    breadcrumb.innerHTML = d
      ? `<a href="doctors.html">Find a doctor</a> / <a href="doctor-profile.html?id=${d.id}">${d.name}</a> / Book`
      : `<a href="doctors.html">Find a doctor</a> / Book`;
  }

  function renderSlots() {
    const d = currentDoctor();
    selectedSlot = null;
    if (!d) {
      slotWrap.innerHTML = `<span class="form-hint">Select a doctor to see available slots.</span>`;
      feeSummary.style.display = "none";
      return;
    }
    slotWrap.innerHTML = d.slots
      .map((s) => `<button type="button" class="pill" data-slot="${s}">${s}</button>`)
      .join("");

    slotWrap.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSlot = btn.dataset.slot;
        slotWrap.querySelectorAll(".pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("field-slot").classList.remove("invalid");
        renderFeeSummary();
      });
    });

    renderFeeSummary();
  }

  function renderFeeSummary() {
    const d = currentDoctor();
    if (!d) {
      feeSummary.style.display = "none";
      return;
    }
    feeSummary.style.display = "block";
    feeSummary.innerHTML = `
      <div class="row"><span>Doctor</span><strong>${d.name}</strong></div>
      <div class="row"><span>Department</span><strong>${d.department}</strong></div>
      <div class="row"><span>Date</span><strong>${dateInput.value ? formatDate(dateInput.value) : "—"}</strong></div>
      <div class="row"><span>Time slot</span><strong>${selectedSlot || "—"}</strong></div>
      <div class="row total"><span>Consultation fee</span><strong>${formatCurrency(d.fee)}</strong></div>
    `;
  }

  doctorSelect.addEventListener("change", () => {
    renderBreadcrumb();
    renderSlots();
    document.getElementById("field-doctor").classList.remove("invalid");
  });
  dateInput.addEventListener("change", renderFeeSummary);

  renderBreadcrumb();
  renderSlots();

  function setInvalid(fieldId, invalid) {
    document.getElementById(fieldId).classList.toggle("invalid", invalid);
  }

  function validate() {
    let valid = true;

    const name = document.getElementById("patientName").value.trim();
    setInvalid("field-name", name.length < 2);
    if (name.length < 2) valid = false;

    const age = Number(document.getElementById("patientAge").value);
    const ageInvalid = !age || age <= 0 || age > 120;
    setInvalid("field-age", ageInvalid);
    if (ageInvalid) valid = false;

    const gender = document.getElementById("patientGender").value;
    setInvalid("field-gender", !gender);
    if (!gender) valid = false;

    const phone = document.getElementById("patientPhone").value.trim();
    const phoneInvalid = !/^[6-9]\d{9}$/.test(phone);
    setInvalid("field-phone", phoneInvalid);
    if (phoneInvalid) valid = false;

    const email = document.getElementById("patientEmail").value.trim();
    const emailInvalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    setInvalid("field-email", emailInvalid);
    if (emailInvalid) valid = false;

    const doctorInvalid = !doctorSelect.value;
    setInvalid("field-doctor", doctorInvalid);
    if (doctorInvalid) valid = false;

    const dateInvalid = !dateInput.value || dateInput.value < todayISO();
    setInvalid("field-date", dateInvalid);
    if (dateInvalid) valid = false;

    setInvalid("field-slot", !selectedSlot);
    if (!selectedSlot) valid = false;

    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      toast("Please fix the highlighted fields.");
      const firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const doctor = currentDoctor();
    const appointment = {
      id: generateAppointmentId(),
      doctorId: doctor.id,
      doctorName: doctor.name,
      department: doctor.department,
      fee: doctor.fee,
      patientName: document.getElementById("patientName").value.trim(),
      patientAge: document.getElementById("patientAge").value,
      patientGender: document.getElementById("patientGender").value,
      patientPhone: document.getElementById("patientPhone").value.trim(),
      patientEmail: document.getElementById("patientEmail").value.trim(),
      notes: document.getElementById("patientNotes").value.trim(),
      date: dateInput.value,
      slot: selectedSlot,
      status: "Confirmed",
      bookedAt: new Date().toISOString()
    };

    saveAppointment(appointment);
    window.location.href = `summary.html?confirm=${appointment.id}`;
  });
});
