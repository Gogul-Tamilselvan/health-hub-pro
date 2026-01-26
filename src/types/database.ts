export type AppRole = 'doctor' | 'receptionist';
export type PatientStatus = 'attended' | 'not_attended';
export type EarningType = 'consultation' | 'admission' | 'medicine';
export type Gender = 'male' | 'female' | 'other';
export type DoctorStatus = 'active' | 'inactive';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface Doctor {
  id: string;
  user_id: string;
  specialization: string;
  phone: string;
  status: DoctorStatus;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  patient_id: string;
  full_name: string;
  age: number;
  gender: Gender;
  phone: string;
  address: string | null;
  health_problem: string;
  assigned_doctor_id: string | null;
  admission_date: string;
  discharge_date: string | null;
  status: PatientStatus;
  consultation_fee: number;
  is_paid: boolean;
  created_at: string;
  updated_at: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price_per_unit: number;
  expiry_date: string;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  diagnosis: string;
  notes: string | null;
  created_at: string;
}

export interface PrescriptionMedicine {
  id: string;
  prescription_id: string;
  medicine_id: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
}

export interface Earning {
  id: string;
  type: EarningType;
  patient_id: string | null;
  amount: number;
  description: string;
  date: string;
  created_at: string;
}
