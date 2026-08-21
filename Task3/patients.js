/* ============================================================
   MediCore Admin — Patient Management
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderPatStats();
  applyQueryParam();
  renderPatients();

  document.getElementById('patSearch').addEventListener('input', renderPatients);
  document.getElementById('patStatusFilter').addEventListener('change', renderPatients);
  document.getElementById('patGenderFilter').addEventListener('change', renderPatients);
});

function applyQueryParam(){
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if(q) document.getElementById('patSearch').value = q;
}

function renderPatStats(){
  const patients = getAll('patients');
  const admitted = patients.filter(p => p.status === 'Admitted').length;
  const outpatient = patients.filter(p => p.status === 'Outpatient').length;
  const discharged = patients.filter(p => p.status === 'Discharged').length;

  const cards = [
    { label:'Total Patients', value: patients.length, sub:'in the system', color:'c-teal', icon:'<path d="M18 20a6 6 0 0 0-12 0"/><circle cx="12" cy="9" r="4"/>' },
    { label:'Admitted', value: admitted, sub:'currently in-ward', color:'c-danger', icon:'<rect x="4" y="10" width="16" height="9" rx="1.5"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/>' },
    { label:'Outpatient', value: outpatient, sub:'under active care', color:'c-amber', icon:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>' },
    { label:'Discharged', value: discharged, sub:'treatment complete', color:'c-success', icon:'<path d="M20 6 9 17l-5-5"/>' }
  ];
  document.getElementById('patStatGrid').innerHTML = cards.map(c => `
    <div class="vital-card ${c.color}">
      <div class="vital-top">
        <span class="vital-label">${c.label}</span>
        <span class="vital-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
      </div>
      <div class="vital-value">${c.value}</div>
      <div class="vital-trend">${c.sub}</div>
    </div>`).join('');
}

function renderPatients(){
  const q = document.getElementById('patSearch').value.trim().toLowerCase();
  const statusFilter = document.getElementById('patStatusFilter').value;
  const genderFilter = document.getElementById('patGenderFilter').value;

  let patients = getAll('patients');
  if(q) patients = patients.filter(p => p.name.toLowerCase().includes(q) || (p.phone||'').includes(q));
  if(statusFilter) patients = patients.filter(p => p.status === statusFilter);
  if(genderFilter) patients = patients.filter(p => p.gender === genderFilter);

  document.getElementById('patResultCount').textContent = `${patients.length} patient${patients.length===1?'':'s'}`;

  const tbody = document.getElementById('patientsTbody');
  if(patients.length === 0){
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <h4>No patients found</h4><p>Try adjusting your search or filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => {
    const color = avatarColor(p.id);
    return `<tr>
      <td data-label="Patient">
        <div class="name-row">
          <div class="avatar-mini" style="background:${color}">${initials(p.name)}</div>
          <div><div class="cell-name">${escapeHtml(p.name)}</div><div class="cell-sub">${escapeHtml(p.address || '—')}</div></div>
        </div>
      </td>
      <td data-label="Age / Gender">${p.age} yrs · ${escapeHtml(p.gender)}</td>
      <td data-label="Blood Group"><span class="badge badge-muted">${escapeHtml(p.bloodGroup || '—')}</span></td>
      <td data-label="Contact"><div class="cell-name" style="font-weight:500;">${escapeHtml(p.phone)}</div><div class="cell-sub">${escapeHtml(p.email || '—')}</div></td>
      <td data-label="Status"><span class="badge ${statusBadgeClass(p.status)}">${p.status}</span></td>
      <td data-label="">
        <div class="row-actions">
          <button class="icon-btn" title="Edit" onclick="openPatientForm('${p.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" onclick="removePatient('${p.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function openPatientForm(id){
  document.getElementById('patientForm').reset();
  ['f-patName','f-patAge','f-patGender','f-patPhone','f-patEmail'].forEach(f => document.getElementById(f).classList.remove('invalid'));
  document.getElementById('patientId').value = '';
  document.getElementById('patientModalTitle').textContent = id ? 'Edit Patient' : 'Add Patient';

  if(id){
    const p = getById('patients', id);
    if(p){
      document.getElementById('patientId').value = p.id;
      document.getElementById('patName').value = p.name;
      document.getElementById('patAge').value = p.age;
      document.getElementById('patGender').value = p.gender;
      document.getElementById('patBlood').value = p.bloodGroup || '';
      document.getElementById('patStatus').value = p.status;
      document.getElementById('patPhone').value = p.phone;
      document.getElementById('patEmail').value = p.email || '';
      document.getElementById('patAddress').value = p.address || '';
    }
  }
  openModal('patientModal');
}

function savePatient(){
  const fields = {
    patName: { el: document.getElementById('f-patName'), test: v => v.trim().length >= 2 },
    patAge: { el: document.getElementById('f-patAge'), test: v => v !== '' && Number(v) >= 0 && Number(v) <= 120 },
    patGender: { el: document.getElementById('f-patGender'), test: v => v !== '' },
    patPhone: { el: document.getElementById('f-patPhone'), test: v => /^[+\d][\d\s-]{6,}$/.test(v.trim()) },
    patEmail: { el: document.getElementById('f-patEmail'), test: v => v.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) }
  };
  let valid = true;
  Object.entries(fields).forEach(([id, cfg]) => {
    const val = document.getElementById(id).value;
    const ok = cfg.test(val);
    cfg.el.classList.toggle('invalid', !ok);
    if(!ok) valid = false;
  });
  if(!valid){ toast('Please fix the highlighted fields', 'error'); return; }

  const id = document.getElementById('patientId').value;
  const payload = {
    name: document.getElementById('patName').value.trim(),
    age: Number(document.getElementById('patAge').value),
    gender: document.getElementById('patGender').value,
    bloodGroup: document.getElementById('patBlood').value,
    status: document.getElementById('patStatus').value,
    phone: document.getElementById('patPhone').value.trim(),
    email: document.getElementById('patEmail').value.trim(),
    address: document.getElementById('patAddress').value.trim()
  };

  if(id){
    updateItem('patients', id, payload);
    toast('Patient record updated');
  }else{
    addItem('patients', payload, 'PAT');
    toast('Patient added successfully');
  }
  closeModal('patientModal');
  renderPatStats();
  renderPatients();
}

function removePatient(id){
  const p = getById('patients', id);
  confirmAction(`Remove ${p ? p.name : 'this patient'} from records? This cannot be undone.`, () => {
    deleteItem('patients', id);
    toast('Patient removed');
    renderPatStats();
    renderPatients();
  });
}
