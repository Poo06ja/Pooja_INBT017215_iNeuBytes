/* ============================================================
   MediCore Admin — Doctor Management
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  populateDeptSelects();
  renderDocStats();
  renderDoctors();

  document.getElementById('docSearch').addEventListener('input', renderDoctors);
  document.getElementById('docDeptFilter').addEventListener('change', renderDoctors);
  document.getElementById('docStatusFilter').addEventListener('change', renderDoctors);
});

function populateDeptSelects(){
  const depts = getAll('departments');
  const filterSel = document.getElementById('docDeptFilter');
  const formSel = document.getElementById('docDept');
  depts.forEach(d => {
    filterSel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${escapeHtml(d.name)}</option>`);
    formSel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${escapeHtml(d.name)}</option>`);
  });
}

function renderDocStats(){
  const doctors = getAll('doctors');
  const active = doctors.filter(d => d.status === 'Active').length;
  const onLeave = doctors.filter(d => d.status === 'On Leave').length;
  const specs = new Set(doctors.map(d => d.specialization)).size;

  const cards = [
    { label:'Total Doctors', value: doctors.length, sub:'across all departments', color:'c-teal', icon:'<path d="M12 2a5 5 0 0 1 5 5c0 2-1 3.2-1 4.5V13a4 4 0 0 1-8 0v-1.5C7 10.2 7 9 7 7a5 5 0 0 1 5-5Z"/><path d="M6 21v-1a6 6 0 0 1 6-6 6 6 0 0 1 6 6v1"/>' },
    { label:'Active', value: active, sub:'currently on duty', color:'c-success', icon:'<path d="M20 6 9 17l-5-5"/>' },
    { label:'On Leave', value: onLeave, sub:'temporarily unavailable', color:'c-amber', icon:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
    { label:'Specializations', value: specs, sub:'distinct specialties', color:'c-danger', icon:'<path d="M12 2v20M2 12h20"/>' }
  ];
  document.getElementById('docStatGrid').innerHTML = cards.map(c => `
    <div class="vital-card ${c.color}">
      <div class="vital-top">
        <span class="vital-label">${c.label}</span>
        <span class="vital-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
      </div>
      <div class="vital-value">${c.value}</div>
      <div class="vital-trend">${c.sub}</div>
    </div>`).join('');
}

function renderDoctors(){
  const q = document.getElementById('docSearch').value.trim().toLowerCase();
  const deptFilter = document.getElementById('docDeptFilter').value;
  const statusFilter = document.getElementById('docStatusFilter').value;
  const depts = getAll('departments');

  let doctors = getAll('doctors');
  if(q) doctors = doctors.filter(d => d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
  if(deptFilter) doctors = doctors.filter(d => d.departmentId === deptFilter);
  if(statusFilter) doctors = doctors.filter(d => d.status === statusFilter);

  document.getElementById('docResultCount').textContent = `${doctors.length} doctor${doctors.length===1?'':'s'}`;

  const tbody = document.getElementById('doctorsTbody');
  if(doctors.length === 0){
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <h4>No doctors found</h4><p>Try adjusting your search or filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = doctors.map(d => {
    const dept = depts.find(x => x.id === d.departmentId);
    const color = avatarColor(d.id);
    return `<tr>
      <td data-label="Doctor">
        <div class="name-row">
          <div class="avatar-mini" style="background:${color}">${initials(d.name)}</div>
          <div><div class="cell-name">${escapeHtml(d.name)}</div><div class="cell-sub">${d.experience || 0} yrs experience</div></div>
        </div>
      </td>
      <td data-label="Specialization">${escapeHtml(d.specialization)}</td>
      <td data-label="Department">${dept ? `<span class="dept-chip"><span class="dept-dot" style="background:${deptColor(dept.id)}"></span>${escapeHtml(dept.name)}</span>` : '<span class="cell-sub">Unassigned</span>'}</td>
      <td data-label="Contact"><div class="cell-name" style="font-weight:500;">${escapeHtml(d.phone)}</div><div class="cell-sub">${escapeHtml(d.email)}</div></td>
      <td data-label="Status"><span class="badge ${statusBadgeClass(d.status)}">${d.status}</span></td>
      <td data-label="">
        <div class="row-actions">
          <button class="icon-btn" title="Edit" onclick="openDoctorForm('${d.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" onclick="removeDoctor('${d.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function openDoctorForm(id){
  document.getElementById('doctorForm').reset();
  ['f-docName','f-docSpec','f-docDept','f-docPhone','f-docEmail'].forEach(f => document.getElementById(f).classList.remove('invalid'));
  document.getElementById('doctorId').value = '';
  document.getElementById('doctorModalTitle').textContent = id ? 'Edit Doctor' : 'Add Doctor';

  if(id){
    const d = getById('doctors', id);
    if(d){
      document.getElementById('doctorId').value = d.id;
      document.getElementById('docName').value = d.name;
      document.getElementById('docSpec').value = d.specialization;
      document.getElementById('docDept').value = d.departmentId;
      document.getElementById('docPhone').value = d.phone;
      document.getElementById('docEmail').value = d.email;
      document.getElementById('docExp').value = d.experience || '';
      document.getElementById('docStatus').value = d.status;
    }
  }
  openModal('doctorModal');
}

function saveDoctor(){
  const fields = {
    docName: { el: document.getElementById('f-docName'), test: v => v.trim().length >= 2 },
    docSpec: { el: document.getElementById('f-docSpec'), test: v => v.trim().length >= 2 },
    docDept: { el: document.getElementById('f-docDept'), test: v => v !== '' },
    docPhone: { el: document.getElementById('f-docPhone'), test: v => /^[+\d][\d\s-]{6,}$/.test(v.trim()) },
    docEmail: { el: document.getElementById('f-docEmail'), test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) }
  };
  let valid = true;
  Object.entries(fields).forEach(([id, cfg]) => {
    const val = document.getElementById(id).value;
    const ok = cfg.test(val);
    cfg.el.classList.toggle('invalid', !ok);
    if(!ok) valid = false;
  });
  if(!valid){ toast('Please fix the highlighted fields', 'error'); return; }

  const id = document.getElementById('doctorId').value;
  const payload = {
    name: document.getElementById('docName').value.trim(),
    specialization: document.getElementById('docSpec').value.trim(),
    departmentId: document.getElementById('docDept').value,
    phone: document.getElementById('docPhone').value.trim(),
    email: document.getElementById('docEmail').value.trim(),
    experience: Number(document.getElementById('docExp').value) || 0,
    status: document.getElementById('docStatus').value
  };

  if(id){
    updateItem('doctors', id, payload);
    toast('Doctor details updated');
  }else{
    addItem('doctors', payload, 'DOC');
    toast('Doctor added successfully');
  }
  closeModal('doctorModal');
  renderDocStats();
  renderDoctors();
}

function removeDoctor(id){
  const d = getById('doctors', id);
  confirmAction(`Remove ${d ? d.name : 'this doctor'} from the directory? This cannot be undone.`, () => {
    deleteItem('doctors', id);
    toast('Doctor removed');
    renderDocStats();
    renderDoctors();
  });
}
