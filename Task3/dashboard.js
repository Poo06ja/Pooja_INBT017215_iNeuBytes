/* ============================================================
   MediCore Admin — Dashboard Home logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  renderStats();
  renderRecentAppointments();
  renderDeptOverview();
  renderApptReport();

  document.getElementById('resetDataBtn').addEventListener('click', () => {
    confirmAction('This will reset all doctors, patients, appointments and departments back to sample data. Continue?', () => {
      resetAllData();
      toast('Sample data reset');
      renderStats(); renderRecentAppointments(); renderDeptOverview(); renderApptReport();
    });
  });

  document.getElementById('globalSearch').addEventListener('keydown', (e) => {
    if(e.key === 'Enter' && e.target.value.trim()){
      window.location.href = `patients.html?q=${encodeURIComponent(e.target.value.trim())}`;
    }
  });
});

function pulseSvg(color){
  return `<svg class="vital-pulse" viewBox="0 0 200 30" preserveAspectRatio="none">
    <polyline points="0,20 20,20 30,6 42,26 55,14 70,20 90,20 100,10 112,22 130,20 200,20"
      fill="none" stroke="${color}" stroke-width="2" opacity="0.55" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderStats(){
  const doctors = getAll('doctors');
  const patients = getAll('patients');
  const appts = getAll('appointments');
  const depts = getAll('departments');
  const todayStr = new Date().toISOString().slice(0,10);
  const todaysAppts = appts.filter(a => a.date === todayStr).length;

  const cards = [
    { label:'Total Doctors', value: doctors.length, sub:`${doctors.filter(d=>d.status==='Active').length} active`, color:'c-teal',
      icon:'<path d="M12 2a5 5 0 0 1 5 5c0 2-1 3.2-1 4.5V13a4 4 0 0 1-8 0v-1.5C7 10.2 7 9 7 7a5 5 0 0 1 5-5Z"/><path d="M6 21v-1a6 6 0 0 1 6-6 6 6 0 0 1 6 6v1"/>' },
    { label:'Total Patients', value: patients.length, sub:`${patients.filter(p=>p.status==='Admitted').length} admitted`, color:'c-amber',
      icon:'<path d="M18 20a6 6 0 0 0-12 0"/><circle cx="12" cy="9" r="4"/>' },
    { label:'Total Appointments', value: appts.length, sub:`${todaysAppts} scheduled today`, color:'c-success',
      icon:'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M8 3v3M16 3v3M3 9.5h18"/>' },
    { label:'Departments', value: depts.length, sub:`${depts.filter(d=>d.status==='Active').length} operational`, color:'c-danger',
      icon:'<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-6h6v6"/>' }
  ];

  document.getElementById('statGrid').innerHTML = cards.map(c => `
    <div class="vital-card ${c.color}">
      <div class="vital-top">
        <span class="vital-label">${c.label}</span>
        <span class="vital-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.icon}</svg></span>
      </div>
      <div class="vital-value">${c.value}</div>
      <div class="vital-trend">${c.sub}</div>
      ${pulseSvg('currentColor').replace('currentColor', getComputedCardColor(c.color))}
    </div>
  `).join('');
}

function getComputedCardColor(cls){
  const map = { 'c-teal':'#1C7C7C','c-amber':'#E0862B','c-success':'#2E9E5B','c-danger':'#D6473F' };
  return map[cls] || '#1C7C7C';
}

function renderRecentAppointments(){
  const appts = getAll('appointments')
    .slice()
    .sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time))
    .slice(0,6);
  const doctors = getAll('doctors');
  const patients = getAll('patients');
  const tbody = document.querySelector('#recentApptTable tbody');

  if(appts.length === 0){
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><h4>No appointments yet</h4><p>New bookings will show up here.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = appts.map(a => {
    const p = patients.find(x => x.id === a.patientId);
    const d = doctors.find(x => x.id === a.doctorId);
    return `<tr>
      <td data-label="Patient">${escapeHtml(p ? p.name : 'Unknown')}</td>
      <td data-label="Doctor">${escapeHtml(d ? d.name : 'Unassigned')}</td>
      <td data-label="Time"><span class="cell-sub">${formatDate(a.date)} · ${a.time}</span></td>
      <td data-label="Status"><span class="badge ${statusBadgeClass(a.status)}">${a.status}</span></td>
    </tr>`;
  }).join('');
}

function renderDeptOverview(){
  const depts = getAll('departments');
  const doctors = getAll('doctors');
  const el = document.getElementById('deptOverview');

  if(depts.length === 0){
    el.innerHTML = `<div class="empty-state"><h4>No departments</h4><p>Add a department to get started.</p></div>`;
    return;
  }

  el.innerHTML = `<ul style="display:flex; flex-direction:column; gap:14px; padding:10px 0;">` + depts.map(d => {
    const count = doctors.filter(doc => doc.departmentId === d.id).length;
    const color = deptColor(d.id);
    return `<li style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
      <span class="dept-chip"><span class="dept-dot" style="background:${color}"></span>${escapeHtml(d.name)}</span>
      <span class="cell-sub" style="margin:0;">${count} doctor${count===1?'':'s'}</span>
    </li>`;
  }).join('') + `</ul>`;
}

function renderApptReport(){
  const appts = getAll('appointments');
  const statuses = ['Scheduled','Completed','Pending','Cancelled'];
  const colors = { Scheduled:'#1C7C7C', Completed:'#2E9E5B', Pending:'#D69A1F', Cancelled:'#D6473F' };
  const total = appts.length || 1;
  const el = document.getElementById('apptReport');

  el.innerHTML = `<div style="display:flex; flex-direction:column; gap:14px; padding:12px 0;">` +
    statuses.map(s => {
      const count = appts.filter(a => a.status === s).length;
      const pct = Math.round((count/total)*100);
      return `<div>
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;">
          <span style="font-weight:600;">${s}</span>
          <span class="cell-sub" style="margin:0;">${count} · ${pct}%</span>
        </div>
        <div style="height:8px; background:#EEF2F4; border-radius:999px; overflow:hidden;">
          <div style="height:100%; width:${pct}%; background:${colors[s]}; border-radius:999px;"></div>
        </div>
      </div>`;
    }).join('') + `</div>`;
}
