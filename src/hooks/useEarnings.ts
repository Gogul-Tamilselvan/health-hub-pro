import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Earning, EarningType } from '@/types/database';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export interface EarningWithPatient extends Earning {
  patients: {
    full_name: string;
    patient_id: string;
  } | null;
}

export function useEarnings(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: queryKeys.earnings.withDateRange(startDate, endDate),
    queryFn: async () => {
      let query = supabase
        .from('earnings')
        .select(`
          *,
          patients (
            full_name,
            patient_id
          )
        `)
        .order('date', { ascending: false });

      if (startDate) {
        query = query.gte('date', startDate);
      }
      if (endDate) {
        query = query.lte('date', endDate);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as EarningWithPatient[];
    },
    staleTime: staleTimeConfig.earnings,
  });
}

export function useEarningsStats() {
  return useQuery({
    queryKey: queryKeys.earnings.stats,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('earnings')
        .select('amount, type, date');

      if (error) throw error;

      const today = new Date();
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      
      const total = (data || []).reduce((sum, e: any) => sum + Number(e.amount), 0);
      
      const monthlyTotal = (data || [])
        .filter((e: any) => new Date(e.date) >= thisMonth)
        .reduce((sum, e: any) => sum + Number(e.amount), 0);

      const byType = {
        consultation: (data || []).filter((e: any) => e.type === 'consultation').reduce((sum, e: any) => sum + Number(e.amount), 0),
        admission: (data || []).filter((e: any) => e.type === 'admission').reduce((sum, e: any) => sum + Number(e.amount), 0),
        medicine: (data || []).filter((e: any) => e.type === 'medicine').reduce((sum, e: any) => sum + Number(e.amount), 0),
      };

      return {
        total,
        monthlyTotal,
        byType,
      };
    },
    staleTime: staleTimeConfig.earnings,
  });
}

export function useCreateEarning() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (earning: Omit<Earning, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('earnings')
        .insert(earning)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['earnings'] });
      queryClient.invalidateQueries({ queryKey: ['earnings-stats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });
}
