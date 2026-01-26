import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DashboardStats {
  totalPatients: number;
  todayAdmissions: number;
  activeDoctors: number;
  admittedPatients: number;
  totalEarnings: number;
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

      // Get patient stats
      const { count: totalPatients } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true });

      const { count: todayAdmissions } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .eq('admission_date', today);

      const { count: admittedPatients } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .neq('status', 'discharged');

      // Get doctor count
      const { count: activeDoctors } = await supabase
        .from('doctors')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      // Get earnings
      const { data: allEarnings } = await supabase
        .from('earnings')
        .select('amount, date');

      const totalEarnings = allEarnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const monthlyEarnings = allEarnings
        ?.filter(e => e.date >= thisMonth)
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      // Get low stock medicines
      const { data: medicines } = await supabase
        .from('medicines')
        .select('quantity, low_stock_threshold');

      const lowStockMedicines = medicines?.filter(m => m.quantity <= m.low_stock_threshold).length || 0;

      return {
        totalPatients: totalPatients || 0,
        todayAdmissions: todayAdmissions || 0,
        activeDoctors: activeDoctors || 0,
        admittedPatients: admittedPatients || 0,
        totalEarnings,
        monthlyEarnings,
        lowStockMedicines,
      };
    },
  });
}
