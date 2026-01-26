import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Medicine } from '@/types/database';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export function useMedicines() {
  return useQuery({
    queryKey: queryKeys.medicines.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('medicines')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return (data || []) as Medicine[];
    },
    staleTime: staleTimeConfig.medicines,
  });
}

export function useLowStockMedicines() {
  return useQuery({
    queryKey: queryKeys.medicines.lowStock,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('medicines')
        .select('*');

      if (error) throw error;
      
      return ((data || []) as Medicine[]).filter(m => m.quantity <= m.low_stock_threshold);
    },
    staleTime: staleTimeConfig.medicines,
  });
}

export function useCreateMedicine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (medicine: Omit<Medicine, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('medicines')
        .insert(medicine)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['low-stock-medicines'] });
    },
  });
}

export function useUpdateMedicine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Medicine> & { id: string }) => {
      const { data, error } = await supabase
        .from('medicines')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['low-stock-medicines'] });
    },
  });
}

export function useDeleteMedicine() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('medicines')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['low-stock-medicines'] });
    },
  });
}

export function useMedicineCategories() {
  return useQuery({
    queryKey: queryKeys.medicines.categories,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('medicines')
        .select('category');

      if (error) throw error;
      
      const categories = [...new Set((data || []).map((m: any) => m.category))];
      return categories.sort() as string[];
    },
    staleTime: staleTimeConfig.categories,
  });
}
