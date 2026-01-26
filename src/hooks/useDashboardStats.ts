import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DashboardStats {
  todayAdmissions: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  lowStockMedicines: number;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const today = new Date().toISOString().split('T')[0];
      const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        .toISOString().split('T')[0];
      const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0];

      // Get today's admissions
      const { count: todayAdmissions } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .eq('admission_date', today);

      // Get earnings
      const { data: allEarnings } = await supabase
        .from('earnings')
        .select('amount, date');

      const weeklyEarnings = allEarnings
        ?.filter(e => e.date && e.date >= thisWeek)
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const monthlyEarnings = allEarnings
        ?.filter(e => e.date && e.date >= thisMonth)
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      // Get low stock medicines
      const { data: medicines } = await supabase
        .from('medicines')
        .select('quantity, low_stock_threshold');

      const lowStockMedicines = medicines?.filter(m => m.quantity <= (m.low_stock_threshold || 0)).length || 0;

      return {
        todayAdmissions: todayAdmissions || 0,
        weeklyEarnings,
        monthlyEarnings,
        lowStockMedicines,
      };
    },
  });
}
