/* ============================================================
   MediCore Admin — Department Management
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  populateHeadDoctorSelect();
  renderDeptStats();
  renderDepts();

  document.getElementById('deptSearch').addEventListener('input', renderDepts);
  document.getElementById('deptStatusFilter').addEventListener('change', renderDepts);
});

function populateHeadDoctorSelect(){
  const doctors = getAll('doctors');
  const sel = document.getElementById('deptHead');
  doctors.forEach(d => sel.insertAdjacentHTML('beforeend', `<option value="${d.id}">${escapeHtml(d.name)}</option>`));
}

function renderDeptStats(){
  const depts = getAll('departments');
  const doctors = getAll('doctors');
  const active = depts.filter(d => d.status === 'Active').length;
  const busiest = depts.map(d => ({ d, count: doctors.filter(doc => doc.departmentId === d.id).length }))
    .sort((a,b) => b.count - a.count)[0];

  const cards = [
    { label:'Total Departments', value: depts.length, sub:'clinical divisions', color:'c-teal', icon:'<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>' },
    { label:'Active', value: active, sub:'currently operational', color:'c-success', icon:'<path d="M20 6 9 17l-5-5"/>' },
    { label:'Total Doctors', value: doctors.length, sub:'assigned across departments', color:'c-amber', icon:'<path d="M12 2a5 5 0 0 1 5 5c0 2-1 3.2-1 4.5V13a4 4 0 0 1-8 0v-1.5C7 10.2 7 9 7 7a5 5 0 0 1 5-5Z"/>' },
    { label:'Largest Team', value: busiest ? busiest.count : 0, sub: busiest ? busiest.d.name : '—', color:'c-danger', icon:'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12.5" y="8" width="3" height="10"/><rect x="18" y="5" width="3" height="13"/>' }
  ];
  document.getElementById('deptStatGrid').innerHTML = cards.map(c => `
    <div class="vital-card ${c.color}">
      <div class="vital-top">
        <span class="vital-label">${c.label}</span>
        <span class="vital-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
      </div>
      <div class="vital-value">${c.value}</div>
      <div class="vital-trend">${c.sub}</div>
    </div>`).join('');
}

function renderDepts(){
  const q = document.getElementById('deptSearch').value.trim().toLowerCase();
  const statusFilter = document.getElementById('deptStatusFilter').value;
  const doctors = getAll('doctors');

  let depts = getAll('departments');
  if(q) depts = depts.filter(d => d.name.toLowerCase().includes(q) || (d.floor||'').toLowerCase().includes(q));
  if(statusFilter) depts = depts.filter(d => d.status === statusFilter);

  document.getElementById('deptResultCount').textContent = `${depts.length} department${depts.length===1?'':'s'}`;

  const tbody = document.getElementById('deptsTbody');
  if(depts.length === 0){
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <h4>No departments found</h4><p>Try adjusting your search or filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = depts.map(d => {
    const head = doctors.find(x => x.id === d.headDoctorId);
    const count = doctors.filter(x => x.departmentId === d.id).length;
    const color = deptColor(d.id);
    return `<tr>
      <td data-label="Department">
        <div class="name-row">
          <span class="dept-dot" style="background:${color}; width:12px; height:12px;"></span>
          <div><div class="cell-name">${escapeHtml(d.name)}</div><div class="cell-sub">${escapeHtml(d.description || '—')}</div></div>
        </div>
      </td>
      <td data-label="Floor">${escapeHtml(d.floor || '—')}</td>
      <td data-label="Head Doctor">${head ? escapeHtml(head.name) : '<span class="cell-sub">Unassigned</span>'}</td>
      <td data-label="Doctors"><span class="badge badge-teal">${count}</span></td>
      <td data-label="Status"><span class="badge ${statusBadgeClass(d.status)}">${d.status}</span></td>
      <td data-label="">
        <div class="row-actions">
          <button class="icon-btn" title="Edit" onclick="openDeptForm('${d.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" onclick="removeDept('${d.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function openDeptForm(id){
  document.getElementById('deptForm').reset();
  ['f-deptName','f-deptFloor'].forEach(f => document.getElementById(f).classList.remove('invalid'));
  document.getElementById('deptId').value = '';
  document.getElementById('deptModalTitle').textContent = id ? 'Edit Department' : 'Add Department';

  if(id){
    const d = getById('departments', id);
    if(d){
      document.getElementById('deptId').value = d.id;
      document.getElementById('deptName').value = d.name;
      document.getElementById('deptFloor').value = d.floor || '';
      document.getElementById('deptHead').value = d.headDoctorId || '';
      document.getElementById('deptStatus').value = d.status;
      document.getElementById('deptDesc').value = d.description || '';
    }
  }
  openModal('deptModal');
}

function saveDept(){
  const fields = {
    deptName: { el: document.getElementById('f-deptName'), test: v => v.trim().length >= 2 },
    deptFloor: { el: document.getElementById('f-deptFloor'), test: v => v.trim().length >= 1 }
  };
  let valid = true;
  Object.entries(fields).forEach(([id, cfg]) => {
    const val = document.getElementById(id).value;
    const ok = cfg.test(val);
    cfg.el.classList.toggle('invalid', !ok);
    if(!ok) valid = false;
  });
  if(!valid){ toast('Please fix the highlighted fields', 'error'); return; }

  const id = document.getElementById('deptId').value;
  const payload = {
    name: document.getElementById('deptName').value.trim(),
    floor: document.getElementById('deptFloor').value.trim(),
    headDoctorId: document.getElementById('deptHead').value,
    status: document.getElementById('deptStatus').value,
    description: document.getElementById('deptDesc').value.trim()
  };

  if(id){
    updateItem('departments', id, payload);
    toast('Department updated');
  }else{
    addItem('departments', payload, 'DPT');
    toast('Department added successfully');
  }
  closeModal('deptModal');
  renderDeptStats();
  renderDepts();
}

function removeDept(id){
  const d = getById('departments', id);
  const inUse = getAll('doctors').some(doc => doc.departmentId === id);
  if(inUse){
    toast('Cannot delete — doctors are still assigned to this department', 'error');
    return;
  }
  confirmAction(`Remove ${d ? d.name : 'this department'}? This cannot be undone.`, () => {
    deleteItem('departments', id);
    toast('Department removed');
    renderDeptStats();
    renderDepts();
  });
}
