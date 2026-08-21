/* ============================================================
   MediCore Admin — shared app behaviours
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  markActiveNav();
  initClock();
});

function initSidebar(){
  const toggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  if(!toggle || !sidebar) return;
  toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
  document.addEventListener('click', (e) => {
    if(window.innerWidth > 900) return;
    if(sidebar.classList.contains('open') && !sidebar.contains(e.target) && !toggle.contains(e.target)){
      sidebar.classList.remove('open');
    }
  });
}

function markActiveNav(){
  const page = document.body.getAttribute('data-page');
  document.querySelectorAll('.sidebar-nav a[data-nav]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-nav') === page);
  });
}

function initClock(){
  const el = document.getElementById('todayLabel');
  if(!el) return;
  const d = new Date();
  el.textContent = d.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

/* ---- Toasts ---- */
function toast(message, type='success'){
  let stack = document.querySelector('.toast-stack');
  if(!stack){
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => { el.style.opacity='0'; el.style.transition='opacity .25s'; setTimeout(()=>el.remove(), 250); }, 2600);
}

/* ---- Confirm dialog (reusable) ---- */
function confirmAction(message, onConfirm){
  const overlay = document.getElementById('confirmOverlay');
  const textEl = document.getElementById('confirmText');
  const yesBtn = document.getElementById('confirmYes');
  if(!overlay || !textEl || !yesBtn) { if(confirm(message)) onConfirm(); return; }
  textEl.textContent = message;
  overlay.classList.add('open');
  const handler = () => {
    overlay.classList.remove('open');
    yesBtn.removeEventListener('click', handler);
    onConfirm();
  };
  yesBtn.addEventListener('click', handler);
  document.getElementById('confirmNo').onclick = () => overlay.classList.remove('open');
}

/* ---- Modal helpers ---- */
function openModal(id){ document.getElementById(id).classList.add('open'); }
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
document.addEventListener('click', (e) => {
  if(e.target.classList && e.target.classList.contains('modal-overlay')){
    e.target.classList.remove('open');
  }
});

/* ---- Small formatting utils ---- */
function initials(name){
  return (name || '').split(' ').filter(Boolean).slice(0,2).map(w => w[0]).join('').toUpperCase();
}
function avatarColor(seed){
  const palette = ['#1C7C7C','#E0862B','#6C63D6','#2E9E5B','#2C7FB8','#B8862C','#8C4FA6','#D6473F'];
  let h = 0;
  String(seed).split('').forEach(c => h += c.charCodeAt(0));
  return palette[h % palette.length];
}
function statusBadgeClass(status){
  const map = {
    'Active':'badge-success', 'Scheduled':'badge-teal', 'Completed':'badge-success',
    'Pending':'badge-warning', 'Cancelled':'badge-danger', 'On Leave':'badge-warning',
    'Admitted':'badge-teal', 'Outpatient':'badge-success', 'Discharged':'badge-muted',
    'Inactive':'badge-muted'
  };
  return map[status] || 'badge-muted';
}
function escapeHtml(str){
  return String(str ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function formatDate(iso){
  if(!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if(isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { day:'2-digit', month:'short', year:'numeric' });
}
