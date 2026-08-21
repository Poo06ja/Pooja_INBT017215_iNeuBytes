/* ============================================================
   MediCore Admin — Appointment Management
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  populateSelects();
  renderApptStats();
  renderAppts();

  document.getElementById('apptSearch').addEventListener('input', renderAppts);
  document.getElementById('apptStatusFilter').addEventListener('change', renderAppts);
  document.getElementById('apptDeptFilter').addEventListener('change', renderAppts);
  document.getElementById('apptDept').addEventListener('change', () => populateDoctorsForDept());
});

function populateSelects(){
  const patients = getAll('patients');
  const depts = getAll('departments');

  const patSel = document.getElementById('apptPatient');
  patients.forEach(p => patSel.insertAdjacentHTML('beforeend', `<option value="${p.id}">${escapeHtml(p.name)} (${p.id})</option>`));

  const deptSel = document.getElementById('apptDept');
  const deptFilterSel = document.getElementById('apptDeptFilter');
  depts.forEach(d => {
    deptSel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${escapeHtml(d.name)}</option>`);
    deptFilterSel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${escapeHtml(d.name)}</option>`);
  });
}

function populateDoctorsForDept(selectedDoctorId){
  const deptId = document.getElementById('apptDept').value;
  const doctors = getAll('doctors').filter(d => !deptId || d.departmentId === deptId);
  const sel = document.getElementById('apptDoctor');
  sel.innerHTML = '<option value="">Select doctor…</option>' +
    doctors.map(d => `<option value="${d.id}">${escapeHtml(d.name)} — ${escapeHtml(d.specialization)}</option>`).join('');
  if(selectedDoctorId) sel.value = selectedDoctorId;
}

function renderApptStats(){
  const appts = getAll('appointments');
  const today = new Date().toISOString().slice(0,10);
  const cards = [
    { label:'Total Appointments', value: appts.length, sub:'all-time records', color:'c-teal', icon:'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M8 3v3M16 3v3M3 9.5h18"/>' },
    { label:"Today's Bookings", value: appts.filter(a=>a.date===today).length, sub:'scheduled for today', color:'c-amber', icon:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
    { label:'Pending', value: appts.filter(a=>a.status==='Pending').length, sub:'awaiting confirmation', color:'c-amber', icon:'<path d="M12 9v4M12 17h.01"/><circle cx="12" cy="12" r="9"/>' },
    { label:'Cancelled', value: appts.filter(a=>a.status==='Cancelled').length, sub:'no longer active', color:'c-danger', icon:'<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>' }
  ];
  document.getElementById('apptStatGrid').innerHTML = cards.map(c => `
    <div class="vital-card ${c.color}">
      <div class="vital-top">
        <span class="vital-label">${c.label}</span>
        <span class="vital-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
      </div>
      <div class="vital-value">${c.value}</div>
      <div class="vital-trend">${c.sub}</div>
    </div>`).join('');
}

function renderAppts(){
  const q = document.getElementById('apptSearch').value.trim().toLowerCase();
  const statusFilter = document.getElementById('apptStatusFilter').value;
  const deptFilter = document.getElementById('apptDeptFilter').value;
  const patients = getAll('patients');
  const doctors = getAll('doctors');
  const depts = getAll('departments');

  let appts = getAll('appointments').slice().sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time));

  const withNames = appts.map(a => ({
    ...a,
    patientName: (patients.find(p => p.id === a.patientId) || {}).name || 'Unknown',
    doctorName: (doctors.find(d => d.id === a.doctorId) || {}).name || 'Unassigned'
  }));

  let filtered = withNames;
  if(q) filtered = filtered.filter(a => a.patientName.toLowerCase().includes(q) || a.doctorName.toLowerCase().includes(q));
  if(statusFilter) filtered = filtered.filter(a => a.status === statusFilter);
  if(deptFilter) filtered = filtered.filter(a => a.departmentId === deptFilter);

  document.getElementById('apptResultCount').textContent = `${filtered.length} appointment${filtered.length===1?'':'s'}`;

  const tbody = document.getElementById('apptsTbody');
  if(filtered.length === 0){
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <h4>No appointments found</h4><p>Try adjusting your search or filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(a => {
    const dept = depts.find(x => x.id === a.departmentId);
    return `<tr>
      <td data-label="Patient"><div class="cell-name">${escapeHtml(a.patientName)}</div><div class="cell-sub">${escapeHtml(a.reason || '—')}</div></td>
      <td data-label="Doctor">${escapeHtml(a.doctorName)}</td>
      <td data-label="Department">${dept ? `<span class="dept-chip"><span class="dept-dot" style="background:${deptColor(dept.id)}"></span>${escapeHtml(dept.name)}</span>` : '—'}</td>
      <td data-label="Date & Time"><div class="cell-name" style="font-weight:500;">${formatDate(a.date)}</div><div class="cell-sub">${a.time}</div></td>
      <td data-label="Status">
        <select class="filter-select" style="padding:6px 8px; font-size:12.5px;" onchange="quickUpdateStatus('${a.id}', this.value)">
          ${['Scheduled','Pending','Completed','Cancelled'].map(s => `<option value="${s}" ${s===a.status?'selected':''}>${s}</option>`).join('')}
        </select>
      </td>
      <td data-label="">
        <div class="row-actions">
          <button class="icon-btn" title="Edit" onclick="openApptForm('${a.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" onclick="removeAppt('${a.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function quickUpdateStatus(id, status){
  updateItem('appointments', id, { status });
  toast(`Appointment marked ${status}`);
  renderApptStats();
}

function openApptForm(id){
  document.getElementById('apptForm').reset();
  ['f-apptPatient','f-apptDept','f-apptDoctor','f-apptDate','f-apptTime'].forEach(f => document.getElementById(f).classList.remove('invalid'));
  document.getElementById('apptId').value = '';
  document.getElementById('apptModalTitle').textContent = id ? 'Edit Appointment' : 'New Appointment';
  populateDoctorsForDept();

  if(id){
    const a = getById('appointments', id);
    if(a){
      document.getElementById('apptId').value = a.id;
      document.getElementById('apptPatient').value = a.patientId;
      document.getElementById('apptDept').value = a.departmentId;
      populateDoctorsForDept(a.doctorId);
      document.getElementById('apptDate').value = a.date;
      document.getElementById('apptTime').value = a.time;
      document.getElementById('apptReason').value = a.reason || '';
      document.getElementById('apptStatus').value = a.status;
    }
  }
  openModal('apptModal');
}

function saveAppt(){
  const fields = {
    apptPatient: { el: document.getElementById('f-apptPatient'), test: v => v !== '' },
    apptDept: { el: document.getElementById('f-apptDept'), test: v => v !== '' },
    apptDoctor: { el: document.getElementById('f-apptDoctor'), test: v => v !== '' },
    apptDate: { el: document.getElementById('f-apptDate'), test: v => v !== '' },
    apptTime: { el: document.getElementById('f-apptTime'), test: v => v !== '' }
  };
  let valid = true;
  Object.entries(fields).forEach(([id, cfg]) => {
    const val = document.getElementById(id).value;
    const ok = cfg.test(val);
    cfg.el.classList.toggle('invalid', !ok);
    if(!ok) valid = false;
  });
  if(!valid){ toast('Please fix the highlighted fields', 'error'); return; }

  const id = document.getElementById('apptId').value;
  const payload = {
    patientId: document.getElementById('apptPatient').value,
    departmentId: document.getElementById('apptDept').value,
    doctorId: document.getElementById('apptDoctor').value,
    date: document.getElementById('apptDate').value,
    time: document.getElementById('apptTime').value,
    reason: document.getElementById('apptReason').value.trim(),
    status: document.getElementById('apptStatus').value
  };

  if(id){
    updateItem('appointments', id, payload);
    toast('Appointment updated');
  }else{
    addItem('appointments', payload, 'APT');
    toast('Appointment booked successfully');
  }
  closeModal('apptModal');
  renderApptStats();
  renderAppts();
}

function removeAppt(id){
  confirmAction('Cancel and delete this appointment record? This cannot be undone.', () => {
    deleteItem('appointments', id);
    toast('Appointment removed');
    renderApptStats();
    renderAppts();
  });
}
