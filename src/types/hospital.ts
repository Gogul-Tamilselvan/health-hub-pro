export type UserRole = 'admin' | 'doctor' | 'receptionist';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface Patient {
  id: string;
  patientId: string; // Auto-generated ID like "PT-2024-0001"
  fullName: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  address: string;
  healthProblem: string;
  assignedDoctorId: string;
  assignedDoctorName: string;
  admissionDate: Date;
  dischargeDate?: Date;
  status: 'admitted' | 'discharged' | 'critical';
  createdAt: Date;
  updatedAt: Date;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  patientsCount: number;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  quantity: number;
  pricePerUnit: number;
  expiryDate: Date;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  diagnosis: string;
  notes: string;
  medicines: PrescriptionMedicine[];
  createdAt: Date;
}

export interface PrescriptionMedicine {
  medicineId: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
}

export interface Earning {
  id: string;
  type: 'consultation' | 'admission' | 'medicine';
  patientId?: string;
  patientName?: string;
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
}

export interface DashboardStats {
  totalPatients: number;
  todayAdmissions: number;
  activeDoctors: number;
  totalEarnings: number;
  monthlyEarnings: number;
  admittedPatients: number;
  lowStockMedicines: number;
}
