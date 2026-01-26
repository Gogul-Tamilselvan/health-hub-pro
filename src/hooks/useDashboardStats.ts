import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys, staleTimeConfig } from '@/lib/queryConfig';

export interface DashboardStats {
  todayAdmissions: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  lowStockMedicines: number;
  todayPaidPatients: number;
  todayUnpaidPatients: number;
  todayCollectedAmount: number;
  todayPendingAmount: number;
}

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    staleTime: staleTimeConfig.dashboardStats,
    queryFn: async (): Promise<DashboardStats> => {
      const today = new Date().toISOString().split('T')[0];
      const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        .toISOString().split('T')[0];
      const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0];

      // Get today's admissions with payment info
      const { data: todayPatientsData } = await supabase
        .from('patients')
        .select('id, consultation_fee, is_paid')
        .eq('admission_date', today);

      const todayAdmissions = todayPatientsData?.length || 0;
      const todayPaidPatients = todayPatientsData?.filter(p => p.is_paid).length || 0;
      const todayUnpaidPatients = todayPatientsData?.filter(p => !p.is_paid).length || 0;
      const todayCollectedAmount = todayPatientsData
        ?.filter(p => p.is_paid)
        .reduce((sum, p) => sum + Number(p.consultation_fee || 0), 0) || 0;
      const todayPendingAmount = todayPatientsData
        ?.filter(p => !p.is_paid)
        .reduce((sum, p) => sum + Number(p.consultation_fee || 0), 0) || 0;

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
        todayPaidPatients,
        todayUnpaidPatients,
        todayCollectedAmount,
        todayPendingAmount,
      };
    },
  });
}
