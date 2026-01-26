import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export interface DoctorWithProfile {
  id: string;
  user_id: string;
  specialization: string;
  phone: string;
  status: 'active' | 'inactive';
  full_name: string;
  email: string;
}

export function useDoctors() {
  return useQuery({
    queryKey: queryKeys.doctors.all,
    staleTime: staleTimeConfig.doctors,
    queryFn: async () => {
      const { data: doctors, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('status', 'active');

      if (error) throw error;

      // Fetch profiles for doctors
      const userIds = doctors?.map(d => d.user_id) || [];
      
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]));

      return doctors?.map(doctor => ({
        ...doctor,
        full_name: profileMap.get(doctor.user_id)?.full_name || 'Unknown',
        email: profileMap.get(doctor.user_id)?.email || '',
      })) as DoctorWithProfile[];
    },
  });
}

export function useActiveDoctorsCount() {
  return useQuery({
    queryKey: queryKeys.doctors.activeCount,
    staleTime: staleTimeConfig.doctors,
    queryFn: async () => {
      const { count, error } = await supabase
        .from('doctors')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      if (error) throw error;
      return count || 0;
    },
  });
}
