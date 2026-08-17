/* ----------------------------------------------------------------
   doctors-data.js
   Static "database" of doctors for the Doctor Appointment Booking
   System. In a real product this would come from a backend API;
   here it powers listing, search, filtering, profiles and booking.
------------------------------------------------------------------- */

const DOCTORS = [
  {
    id: "d001",
    name: "Dr. Anjali Rao",
    department: "Cardiology",
    experience: 12,
    fee: 800,
    rating: 4.8,
    initials: "AR",
    bio: "Dr. Rao specializes in preventive cardiology and heart rhythm disorders, with a focus on early detection through lifestyle-driven care plans.",
    education: "MD (Cardiology), St. John's Medical College",
    languages: ["English", "Hindi", "Kannada"],
    slots: ["09:00 AM", "09:30 AM", "11:00 AM", "02:00 PM", "04:30 PM"]
  },
  {
    id: "d002",
    name: "Dr. Vikram Shah",
    department: "Orthopedics",
    experience: 9,
    fee: 650,
    rating: 4.6,
    initials: "VS",
    bio: "Dr. Shah treats sports injuries, joint pain and post-surgical rehabilitation, blending physiotherapy guidance with clinical treatment.",
    education: "MS (Orthopedics), KMC Manipal",
    languages: ["English", "Hindi", "Gujarati"],
    slots: ["10:00 AM", "10:30 AM", "12:00 PM", "03:00 PM", "05:00 PM"]
  },
  {
    id: "d003",
    name: "Dr. Meera Nair",
    department: "Dermatology",
    experience: 7,
    fee: 500,
    rating: 4.7,
    initials: "MN",
    bio: "Dr. Nair focuses on acne, pigmentation and skin allergies, with an evidence-based approach to long-term skin health rather than quick fixes.",
    education: "MD (Dermatology), Amrita Institute",
    languages: ["English", "Malayalam", "Tamil"],
    slots: ["09:30 AM", "11:30 AM", "01:00 PM", "03:30 PM"]
  },
  {
    id: "d004",
    name: "Dr. Arjun Mehta",
    department: "Neurology",
    experience: 15,
    fee: 950,
    rating: 4.9,
    initials: "AM",
    bio: "Dr. Mehta manages migraines, epilepsy and nerve disorders, and leads a weekly clinic dedicated to chronic headache care.",
    education: "DM (Neurology), NIMHANS",
    languages: ["English", "Hindi"],
    slots: ["08:30 AM", "09:00 AM", "10:30 AM", "04:00 PM"]
  },
  {
    id: "d005",
    name: "Dr. Priya Deshmukh",
    department: "Pediatrics",
    experience: 10,
    fee: 550,
    rating: 4.8,
    initials: "PD",
    bio: "Dr. Deshmukh cares for infants through teens, with a gentle, parent-inclusive style for check-ups, vaccinations and growth tracking.",
    education: "MD (Pediatrics), BJ Medical College",
    languages: ["English", "Hindi", "Marathi"],
    slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:30 PM", "05:30 PM"]
  },
  {
    id: "d006",
    name: "Dr. Karan Kapoor",
    department: "Dentistry",
    experience: 6,
    fee: 450,
    rating: 4.5,
    initials: "KK",
    bio: "Dr. Kapoor handles routine dental care, root canals and cosmetic procedures with an emphasis on painless technique.",
    education: "BDS, MDS (Prosthodontics)",
    languages: ["English", "Hindi", "Punjabi"],
    slots: ["10:00 AM", "11:00 AM", "01:30 PM", "04:00 PM", "06:00 PM"]
  },
  {
    id: "d007",
    name: "Dr. Sneha Iyer",
    department: "Gynecology",
    experience: 11,
    fee: 700,
    rating: 4.7,
    initials: "SI",
    bio: "Dr. Iyer supports women through every life stage, from adolescent care to prenatal checkups and menopause management.",
    education: "MS (Obstetrics & Gynecology), CMC Vellore",
    languages: ["English", "Tamil", "Hindi"],
    slots: ["09:00 AM", "11:30 AM", "01:00 PM", "03:00 PM"]
  },
  {
    id: "d008",
    name: "Dr. Rohit Malhotra",
    department: "Cardiology",
    experience: 18,
    fee: 1000,
    rating: 4.9,
    initials: "RM",
    bio: "Dr. Malhotra is a senior interventional cardiologist known for his calm, thorough consultations on complex heart conditions.",
    education: "DM (Cardiology), AIIMS Delhi",
    languages: ["English", "Hindi"],
    slots: ["08:00 AM", "08:30 AM", "12:30 PM", "05:00 PM"]
  }
];

const DEPARTMENTS = [...new Set(DOCTORS.map((d) => d.department))].sort();

function getDoctorById(id) {
  return DOCTORS.find((d) => d.id === id) || null;
}
