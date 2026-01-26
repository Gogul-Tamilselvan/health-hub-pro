import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Patient, PatientStatus, Gender } from '@/types/database';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export interface PatientWithDoctor extends Patient {
  assignedDoctorName: string;
}

export function usePatients() {
  return useQuery({
    queryKey: queryKeys.patients.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select(`
          *,
          doctors (
            id,
            specialization,
            user_id
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const doctorIds = [...new Set(data?.map((p: any) => p.doctors?.user_id).filter(Boolean))];
      
      let doctorProfiles: Record<string, string> = {};
      if (doctorIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', doctorIds);
        
        profiles?.forEach((p: any) => {
          doctorProfiles[p.id] = p.full_name;
        });
      }

      return data?.map((patient: any) => ({
        ...patient,
        assignedDoctorName: patient.doctors?.user_id 
          ? doctorProfiles[patient.doctors.user_id] || 'Unknown'
          : 'Unknown',
      })) || [];
    },
    staleTime: staleTimeConfig.patients,
  });
}

export function useDoctorPatients(doctorUserId: string) {
  return useQuery({
    queryKey: queryKeys.patients.doctorPatients(doctorUserId),
    queryFn: async () => {
      const { data: doctor } = await supabase
        .from('doctors')
        .select('id')
        .eq('user_id', doctorUserId)
        .maybeSingle();

      if (!doctor) return [];

      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('assigned_doctor_id', doctor.id)
        .eq('status', 'not_attended')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!doctorUserId,
    staleTime: staleTimeConfig.patients,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patient: Omit<Patient, 'id' | 'patient_id' | 'created_at' | 'updated_at' | 'admission_date' | 'discharge_date' | 'status' | 'address' | 'assigned_doctor_id'> & { status?: PatientStatus; address?: string; assigned_doctor_id?: string; consultation_fee?: number; is_paid?: boolean }) => {
      const { data: patientId, error: idError } = await supabase
        .rpc('generate_patient_id');

      if (idError) throw idError;

      const { data, error } = await supabase
        .from('patients')
        .insert({
          ...patient,
          patient_id: patientId,
        })
        .select()
        .single();

      if (error) throw error;

      // If payment is received, record it as an earning
      if (patient.is_paid && patient.consultation_fee && patient.consultation_fee > 0) {
        await supabase
          .from('earnings')
          .insert({
            type: 'consultation',
            amount: patient.consultation_fee,
            description: `Consultation fee for ${patient.full_name} (${patientId})`,
            patient_id: data.id,
          });
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['earnings'] });
      queryClient.invalidateQueries({ queryKey: ['earnings-stats'] });
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Patient> & { id: string }) => {
      const { data, error } = await supabase
        .from('patients')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-patients'] });
    },
  });
}

export function useMarkAttended() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patientId: string) => {
      const { data, error } = await supabase
        .from('patients')
        .update({
          status: 'attended' as PatientStatus,
        })
        .eq('id', patientId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patientId: string) => {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patientId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-patients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });
}
