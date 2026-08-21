/* ============================================================
   MediCore Admin — Storage layer (localStorage based CRUD)
   ============================================================ */

const DB_KEYS = {
  doctors: 'hms_doctors',
  patients: 'hms_patients',
  departments: 'hms_departments',
  appointments: 'hms_appointments',
  seeded: 'hms_seeded_v1'
};

const DEPT_COLORS = ['#1C7C7C', '#E0862B', '#6C63D6', '#2E9E5B', '#D6473F', '#2C7FB8', '#B8862C', '#8C4FA6'];

function deptColor(id){
  const n = parseInt(String(id).replace(/\D/g,''), 10) || 0;
  return DEPT_COLORS[n % DEPT_COLORS.length];
}

/* ---- generic collection helpers ---- */
function getAll(collection){
  try{
    const raw = localStorage.getItem(DB_KEYS[collection]);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ console.error('storage read error', e); return []; }
}
function saveAll(collection, arr){
  localStorage.setItem(DB_KEYS[collection], JSON.stringify(arr));
}
function nextId(collection, prefix){
  const items = getAll(collection);
  let max = 0;
  items.forEach(it=>{
    const n = parseInt(String(it.id).replace(/\D/g,''), 10);
    if(!isNaN(n) && n > max) max = n;
  });
  return prefix + String(max + 1).padStart(3, '0');
}
function addItem(collection, item, prefix){
  const items = getAll(collection);
  item.id = nextId(collection, prefix);
  item.createdAt = new Date().toISOString();
  items.push(item);
  saveAll(collection, items);
  return item;
}
function updateItem(collection, id, patch){
  const items = getAll(collection);
  const idx = items.findIndex(it => it.id === id);
  if(idx === -1) return null;
  items[idx] = { ...items[idx], ...patch, id };
  saveAll(collection, items);
  return items[idx];
}
function deleteItem(collection, id){
  const items = getAll(collection).filter(it => it.id !== id);
  saveAll(collection, items);
}
function getById(collection, id){
  return getAll(collection).find(it => it.id === id) || null;
}

/* ============================================================
   Seed data — only runs once so admin edits persist across visits
   ============================================================ */
function seedIfEmpty(){
  if(localStorage.getItem(DB_KEYS.seeded)) return;

  const departments = [
    { id:'DPT001', name:'Cardiology', floor:'3rd Floor', headDoctorId:'DOC001', description:'Heart & vascular care', status:'Active' },
    { id:'DPT002', name:'Neurology', floor:'4th Floor', headDoctorId:'DOC002', description:'Brain & nervous system', status:'Active' },
    { id:'DPT003', name:'Orthopedics', floor:'2nd Floor', headDoctorId:'DOC003', description:'Bones, joints & muscles', status:'Active' },
    { id:'DPT004', name:'Pediatrics', floor:'1st Floor', headDoctorId:'DOC004', description:'Child & infant care', status:'Active' },
    { id:'DPT005', name:'Dermatology', floor:'2nd Floor', headDoctorId:'DOC005', description:'Skin, hair & nails', status:'Active' },
    { id:'DPT006', name:'General Medicine', floor:'1st Floor', headDoctorId:'DOC006', description:'Primary & preventive care', status:'Active' }
  ];

  const doctors = [
    { id:'DOC001', name:'Dr. Ananya Rao', specialization:'Cardiologist', departmentId:'DPT001', phone:'+91 98450 11223', email:'ananya.rao@medicore.in', experience:12, status:'Active' },
    { id:'DOC002', name:'Dr. Karan Mehta', specialization:'Neurologist', departmentId:'DPT002', phone:'+91 98450 22334', email:'karan.mehta@medicore.in', experience:9, status:'Active' },
    { id:'DOC003', name:'Dr. Priya Nair', specialization:'Orthopedic Surgeon', departmentId:'DPT003', phone:'+91 98450 33445', email:'priya.nair@medicore.in', experience:15, status:'On Leave' },
    { id:'DOC004', name:'Dr. Rohit Verma', specialization:'Pediatrician', departmentId:'DPT004', phone:'+91 98450 44556', email:'rohit.verma@medicore.in', experience:7, status:'Active' },
    { id:'DOC005', name:'Dr. Sneha Iyer', specialization:'Dermatologist', departmentId:'DPT005', phone:'+91 98450 55667', email:'sneha.iyer@medicore.in', experience:6, status:'Active' },
    { id:'DOC006', name:'Dr. Arjun Desai', specialization:'General Physician', departmentId:'DPT006', phone:'+91 98450 66778', email:'arjun.desai@medicore.in', experience:10, status:'Active' },
    { id:'DOC007', name:'Dr. Meera Pillai', specialization:'Cardiologist', departmentId:'DPT001', phone:'+91 98450 77889', email:'meera.pillai@medicore.in', experience:5, status:'Active' }
  ];

  const patients = [
    { id:'PAT001', name:'Suresh Kumar', age:54, gender:'Male', phone:'+91 90000 11111', email:'suresh.k@example.com', bloodGroup:'B+', address:'Mysuru, KA', status:'Admitted' },
    { id:'PAT002', name:'Lakshmi Devi', age:61, gender:'Female', phone:'+91 90000 22222', email:'lakshmi.d@example.com', bloodGroup:'O+', address:'Bengaluru, KA', status:'Outpatient' },
    { id:'PAT003', name:'Aditya Sharma', age:29, gender:'Male', phone:'+91 90000 33333', email:'aditya.s@example.com', bloodGroup:'A+', address:'Mysuru, KA', status:'Discharged' },
    { id:'PAT004', name:'Fatima Sheikh', age:8, gender:'Female', phone:'+91 90000 44444', email:'guardian.sheikh@example.com', bloodGroup:'AB+', address:'Mandya, KA', status:'Admitted' },
    { id:'PAT005', name:'Vinod Rao', age:45, gender:'Male', phone:'+91 90000 55555', email:'vinod.rao@example.com', bloodGroup:'B-', address:'Mysuru, KA', status:'Outpatient' },
    { id:'PAT006', name:'Kavya Reddy', age:33, gender:'Female', phone:'+91 90000 66666', email:'kavya.r@example.com', bloodGroup:'O-', address:'Hassan, KA', status:'Outpatient' },
    { id:'PAT007', name:'Manoj Gowda', age:70, gender:'Male', phone:'+91 90000 77777', email:'manoj.g@example.com', bloodGroup:'A-', address:'Mysuru, KA', status:'Admitted' },
    { id:'PAT008', name:'Zara Khan', age:19, gender:'Female', phone:'+91 90000 88888', email:'zara.k@example.com', bloodGroup:'B+', address:'Bengaluru, KA', status:'Discharged' }
  ];

  const today = new Date();
  const fmt = (d)=> d.toISOString().slice(0,10);
  const plus = (n)=>{ const d = new Date(today); d.setDate(d.getDate()+n); return fmt(d); };

  const appointments = [
    { id:'APT001', patientId:'PAT001', doctorId:'DOC001', departmentId:'DPT001', date: plus(0), time:'09:30', reason:'Chest pain follow-up', status:'Scheduled' },
    { id:'APT002', patientId:'PAT002', doctorId:'DOC006', departmentId:'DPT006', date: plus(0), time:'10:15', reason:'General checkup', status:'Completed' },
    { id:'APT003', patientId:'PAT003', doctorId:'DOC003', departmentId:'DPT003', date: plus(1), time:'11:00', reason:'Knee pain', status:'Scheduled' },
    { id:'APT004', patientId:'PAT004', doctorId:'DOC004', departmentId:'DPT004', date: plus(0), time:'13:00', reason:'Vaccination', status:'Pending' },
    { id:'APT005', patientId:'PAT005', doctorId:'DOC002', departmentId:'DPT002', date: plus(-1), time:'15:30', reason:'Migraine evaluation', status:'Completed' },
    { id:'APT006', patientId:'PAT006', doctorId:'DOC005', departmentId:'DPT005', date: plus(2), time:'16:00', reason:'Skin allergy', status:'Scheduled' },
    { id:'APT007', patientId:'PAT007', doctorId:'DOC001', departmentId:'DPT001', date: plus(-2), time:'09:00', reason:'ECG review', status:'Cancelled' },
    { id:'APT008', patientId:'PAT008', doctorId:'DOC007', departmentId:'DPT001', date: plus(1), time:'12:30', reason:'Routine cardiac screening', status:'Pending' },
    { id:'APT009', patientId:'PAT001', doctorId:'DOC006', departmentId:'DPT006', date: plus(3), time:'10:00', reason:'Blood pressure review', status:'Scheduled' }
  ];

  saveAll('departments', departments);
  saveAll('doctors', doctors);
  saveAll('patients', patients);
  saveAll('appointments', appointments);
  localStorage.setItem(DB_KEYS.seeded, '1');
}

function resetAllData(){
  Object.values(DB_KEYS).forEach(k => localStorage.removeItem(k));
  seedIfEmpty();
}

seedIfEmpty();
