import { Patient, Doctor, Medicine, Prescription, Earning, DashboardStats } from '@/types/hospital';

// Generate patient ID
export const generatePatientId = (index: number): string => {
  const year = new Date().getFullYear();
  return `PT-${year}-${String(index).padStart(4, '0')}`;
};

// Mock Doctors
export const mockDoctors: Doctor[] = [
  {
    id: 'd1',
    userId: '2',
    name: 'Dr. John Smith',
    specialization: 'General Medicine',
    phone: '+1 234-567-8901',
    email: 'dr.smith@hospital.com',
    status: 'active',
    patientsCount: 12,
  },
  {
    id: 'd2',
    userId: '4',
    name: 'Dr. Emily Chen',
    specialization: 'Cardiology',
    phone: '+1 234-567-8902',
    email: 'dr.chen@hospital.com',
    status: 'active',
    patientsCount: 8,
  },
  {
    id: 'd3',
    userId: '5',
    name: 'Dr. Michael Brown',
    specialization: 'Orthopedics',
    phone: '+1 234-567-8903',
    email: 'dr.brown@hospital.com',
    status: 'active',
    patientsCount: 6,
  },
];

// Mock Patients
export const mockPatients: Patient[] = [
  {
    id: 'p1',
    patientId: generatePatientId(1),
    fullName: 'James Wilson',
    age: 45,
    gender: 'male',
    phone: '+1 555-0101',
    address: '123 Oak Street, Springfield',
    healthProblem: 'Chest pain and shortness of breath',
    assignedDoctorId: 'd1',
    assignedDoctorName: 'Dr. John Smith',
    admissionDate: new Date('2024-01-15'),
    status: 'admitted',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'p2',
    patientId: generatePatientId(2),
    fullName: 'Sarah Johnson',
    age: 32,
    gender: 'female',
    phone: '+1 555-0102',
    address: '456 Maple Ave, Springfield',
    healthProblem: 'Severe headache and fever',
    assignedDoctorId: 'd1',
    assignedDoctorName: 'Dr. John Smith',
    admissionDate: new Date('2024-01-16'),
    status: 'admitted',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: 'p3',
    patientId: generatePatientId(3),
    fullName: 'Robert Davis',
    age: 58,
    gender: 'male',
    phone: '+1 555-0103',
    address: '789 Pine Road, Springfield',
    healthProblem: 'Heart palpitations',
    assignedDoctorId: 'd2',
    assignedDoctorName: 'Dr. Emily Chen',
    admissionDate: new Date('2024-01-17'),
    status: 'critical',
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
  },
  {
    id: 'p4',
    patientId: generatePatientId(4),
    fullName: 'Emily Martinez',
    age: 28,
    gender: 'female',
    phone: '+1 555-0104',
    address: '321 Elm Street, Springfield',
    healthProblem: 'Knee injury from sports',
    assignedDoctorId: 'd3',
    assignedDoctorName: 'Dr. Michael Brown',
    admissionDate: new Date('2024-01-14'),
    dischargeDate: new Date('2024-01-18'),
    status: 'discharged',
    createdAt: new Date('2024-01-14'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: 'p5',
    patientId: generatePatientId(5),
    fullName: 'William Thompson',
    age: 67,
    gender: 'male',
    phone: '+1 555-0105',
    address: '654 Cedar Lane, Springfield',
    healthProblem: 'Chronic back pain',
    assignedDoctorId: 'd3',
    assignedDoctorName: 'Dr. Michael Brown',
    admissionDate: new Date(),
    status: 'admitted',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Mock Medicines
export const mockMedicines: Medicine[] = [
  {
    id: 'm1',
    name: 'Paracetamol 500mg',
    category: 'Pain Relief',
    quantity: 500,
    pricePerUnit: 0.50,
    expiryDate: new Date('2025-06-15'),
    lowStockThreshold: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'm2',
    name: 'Amoxicillin 250mg',
    category: 'Antibiotics',
    quantity: 45,
    pricePerUnit: 1.20,
    expiryDate: new Date('2024-12-20'),
    lowStockThreshold: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'm3',
    name: 'Omeprazole 20mg',
    category: 'Gastrointestinal',
    quantity: 200,
    pricePerUnit: 0.80,
    expiryDate: new Date('2025-03-10'),
    lowStockThreshold: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'm4',
    name: 'Metformin 500mg',
    category: 'Diabetes',
    quantity: 300,
    pricePerUnit: 0.60,
    expiryDate: new Date('2025-08-25'),
    lowStockThreshold: 75,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'm5',
    name: 'Lisinopril 10mg',
    category: 'Cardiovascular',
    quantity: 25,
    pricePerUnit: 1.50,
    expiryDate: new Date('2024-10-30'),
    lowStockThreshold: 30,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Mock Prescriptions
export const mockPrescriptions: Prescription[] = [
  {
    id: 'rx1',
    patientId: 'p1',
    patientName: 'James Wilson',
    doctorId: 'd1',
    doctorName: 'Dr. John Smith',
    diagnosis: 'Mild angina pectoris',
    notes: 'Patient advised to avoid strenuous activities. Follow-up in 2 weeks.',
    medicines: [
      {
        medicineId: 'm5',
        medicineName: 'Lisinopril 10mg',
        dosage: '10mg',
        frequency: 'Once daily',
        duration: '30 days',
        quantity: 30,
      },
    ],
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'rx2',
    patientId: 'p2',
    patientName: 'Sarah Johnson',
    doctorId: 'd1',
    doctorName: 'Dr. John Smith',
    diagnosis: 'Viral infection with fever',
    notes: 'Rest recommended. Plenty of fluids.',
    medicines: [
      {
        medicineId: 'm1',
        medicineName: 'Paracetamol 500mg',
        dosage: '500mg',
        frequency: 'Every 6 hours',
        duration: '5 days',
        quantity: 20,
      },
    ],
    createdAt: new Date('2024-01-16'),
  },
];

// Mock Earnings
export const mockEarnings: Earning[] = [
  {
    id: 'e1',
    type: 'admission',
    patientId: 'p1',
    patientName: 'James Wilson',
    amount: 500,
    description: 'ICU Admission charges',
    date: new Date('2024-01-15'),
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'e2',
    type: 'consultation',
    patientId: 'p2',
    patientName: 'Sarah Johnson',
    amount: 150,
    description: 'General consultation',
    date: new Date('2024-01-16'),
    createdAt: new Date('2024-01-16'),
  },
  {
    id: 'e3',
    type: 'medicine',
    patientId: 'p1',
    patientName: 'James Wilson',
    amount: 75,
    description: 'Prescribed medicines',
    date: new Date('2024-01-15'),
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'e4',
    type: 'admission',
    patientId: 'p3',
    patientName: 'Robert Davis',
    amount: 800,
    description: 'Cardiac care unit admission',
    date: new Date('2024-01-17'),
    createdAt: new Date('2024-01-17'),
  },
  {
    id: 'e5',
    type: 'consultation',
    patientId: 'p4',
    patientName: 'Emily Martinez',
    amount: 200,
    description: 'Orthopedic consultation',
    date: new Date('2024-01-14'),
    createdAt: new Date('2024-01-14'),
  },
  {
    id: 'e6',
    type: 'consultation',
    patientId: 'p5',
    patientName: 'William Thompson',
    amount: 150,
    description: 'General consultation',
    date: new Date(),
    createdAt: new Date(),
  },
];

// Dashboard Stats
export const getDashboardStats = (): DashboardStats => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayAdmissions = mockPatients.filter(p => {
    const admDate = new Date(p.admissionDate);
    admDate.setHours(0, 0, 0, 0);
    return admDate.getTime() === today.getTime();
  }).length;

  const admittedPatients = mockPatients.filter(p => p.status !== 'discharged').length;
  
  const totalEarnings = mockEarnings.reduce((sum, e) => sum + e.amount, 0);
  
  const thisMonth = new Date();
  thisMonth.setDate(1);
  thisMonth.setHours(0, 0, 0, 0);
  const monthlyEarnings = mockEarnings
    .filter(e => new Date(e.date) >= thisMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  const lowStockMedicines = mockMedicines.filter(m => m.quantity <= m.lowStockThreshold).length;

  return {
    totalPatients: mockPatients.length,
    todayAdmissions,
    activeDoctors: mockDoctors.filter(d => d.status === 'active').length,
    totalEarnings,
    monthlyEarnings,
    admittedPatients,
    lowStockMedicines,
  };
};

// Earnings chart data
export const getEarningsChartData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map((month, index) => ({
    month,
    consultation: Math.floor(Math.random() * 5000) + 3000,
    admission: Math.floor(Math.random() * 8000) + 5000,
    medicine: Math.floor(Math.random() * 2000) + 1000,
  }));
};

// Patient trend data
export const getPatientTrendData = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    day,
    admissions: Math.floor(Math.random() * 10) + 2,
    discharges: Math.floor(Math.random() * 8) + 1,
  }));
};
