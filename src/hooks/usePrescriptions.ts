import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export interface PrescriptionWithDetails {
  id: string;
  diagnosis: string;
  notes: string | null;
  created_at: string;
  patient_id: string;
  doctor_id: string;
  patients: {
    full_name: string;
    patient_id: string;
  } | null;
  doctors: {
    id: string;
    profiles: {
      full_name: string;
    } | null;
  } | null;
  prescription_medicines: {
    id: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: number;
    medicines: {
      name: string;
    } | null;
  }[];
}

export function usePrescriptions() {
  return useQuery({
    queryKey: queryKeys.prescriptions.all,
    staleTime: staleTimeConfig.patients, // Same update frequency as patients
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prescriptions')
        .select(`
          *,
          patients (
            full_name,
            patient_id
          ),
          doctors (
            id,
            user_id
          ),
          prescription_medicines (
            id,
            dosage,
            frequency,
            duration,
            quantity,
            medicines (
              name
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Fetch doctor profiles separately
      const doctorUserIds = [...new Set((data || []).map(d => d.doctors?.user_id).filter(Boolean))];
      
      let profilesMap: Record<string, string> = {};
      if (doctorUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', doctorUserIds);
        
        profilesMap = (profiles || []).reduce((acc, p) => {
          acc[p.id] = p.full_name;
          return acc;
        }, {} as Record<string, string>);
      }
      
      // Transform data to include doctor names
      return (data || []).map(rx => ({
        ...rx,
        doctorName: rx.doctors?.user_id ? profilesMap[rx.doctors.user_id] || 'Unknown Doctor' : 'Unknown Doctor',
        patientName: rx.patients?.full_name || 'Unknown Patient',
      }));
    },
  });
}
