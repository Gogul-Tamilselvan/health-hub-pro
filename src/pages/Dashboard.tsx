import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  UserPlus, 
  IndianRupee, 
  Pill, 
  AlertTriangle,
  Calendar,
  TrendingUp,
  CreditCard,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { usePatients } from '@/hooks/usePatients';
import { useLowStockMedicines } from '@/hooks/useMedicines';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/currency';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: patients, isLoading: patientsLoading } = usePatients();
  const { data: lowStockMedicines } = useLowStockMedicines();

  const recentPatients = patients?.slice(0, 5) || [];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (statsLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading dashboard...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageHeader 
        title={`${getGreeting()}, ${user?.name?.split(' ')[0] || 'User'}`}
        description="Here's what's happening at your hospital today"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground bg-muted px-3 py-2 rounded-lg">
          <Calendar className="w-4 h-4 hidden sm:block" />
          {new Date().toLocaleDateString('en-IN', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          })}
        </div>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 md:mb-8">
        <StatCard
          title="Today's Admissions"
          value={stats?.todayAdmissions || 0}
          subtitle="New patients today"
          icon={UserPlus}
          variant="success"
        />
        <StatCard
          title="Weekly Earnings"
          value={formatCurrency(stats?.weeklyEarnings || 0)}
          subtitle="Last 7 days"
          icon={TrendingUp}
          variant="primary"
        />
        <StatCard
          title="Monthly Earnings"
          value={formatCurrency(stats?.monthlyEarnings || 0)}
          subtitle="This month"
          icon={IndianRupee}
          variant="primary"
        />
        <StatCard
          title="Low Stock Alert"
          value={stats?.lowStockMedicines || 0}
          subtitle="Medicines need restock"
          icon={AlertTriangle}
          variant={stats?.lowStockMedicines ? 'warning' : 'default'}
        />
      </div>

      {/* Payment Summary */}
      <div className="card-medical p-4 sm:p-6 mb-6 md:mb-8">
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-foreground">Today's Payment Summary</h3>
            <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Consultation fee collection status</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-3 sm:p-4 rounded-lg bg-success/10 border border-success/20">
            <div className="flex items-center gap-2 mb-1 sm:mb-2">
              <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
              <span className="text-xs sm:text-sm font-medium text-success">Paid</span>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-foreground">{stats?.todayPaidPatients || 0}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">patients</p>
          </div>
          <div className="p-3 sm:p-4 rounded-lg bg-warning/10 border border-warning/20">
            <div className="flex items-center gap-2 mb-1 sm:mb-2">
              <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-warning" />
              <span className="text-xs sm:text-sm font-medium text-warning">Unpaid</span>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-foreground">{stats?.todayUnpaidPatients || 0}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">patients</p>
          </div>
          <div className="p-3 sm:p-4 rounded-lg bg-success/10 border border-success/20">
            <div className="flex items-center gap-2 mb-1 sm:mb-2">
              <IndianRupee className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
              <span className="text-xs sm:text-sm font-medium text-success">Collected</span>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-foreground">{formatCurrency(stats?.todayCollectedAmount || 0)}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">today</p>
          </div>
          <div className="p-3 sm:p-4 rounded-lg bg-warning/10 border border-warning/20">
            <div className="flex items-center gap-2 mb-1 sm:mb-2">
              <IndianRupee className="w-3 h-3 sm:w-4 sm:h-4 text-warning" />
              <span className="text-xs sm:text-sm font-medium text-warning">Pending</span>
            </div>
            <p className="text-lg sm:text-2xl font-bold text-foreground">{formatCurrency(stats?.todayPendingAmount || 0)}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">to collect</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Patients */}
        <div className="card-medical p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground">Recent Patients</h3>
              <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Latest admissions</p>
            </div>
            <Link to="/patients" className="text-xs sm:text-sm text-primary hover:underline">View all</Link>
          </div>
          {patientsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : recentPatients.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No patients yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentPatients.map((patient: any) => (
                <div 
                  key={patient.id} 
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {patient.full_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{patient.full_name}</p>
                      <p className="text-sm text-muted-foreground">{patient.patient_id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={cn(
                      "badge-status",
                      patient.status === 'attended' && "badge-attended",
                      patient.status === 'not_attended' && "badge-not-attended"
                    )}>
                      {patient.status === 'not_attended' ? 'Not Attended' : 'Attended'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Medicines */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Low Stock Alert</h3>
              <p className="text-sm text-muted-foreground">Medicines needing restock</p>
            </div>
            <div className="flex items-center gap-2">
              {(lowStockMedicines?.length || 0) > 0 && (
                <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              )}
              <Link to="/medicines" className="text-sm text-primary hover:underline">View all</Link>
            </div>
          </div>
          {!lowStockMedicines || lowStockMedicines.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Pill className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>All medicines are well stocked</p>
            </div>
          ) : (
            <div className="space-y-4">
              {lowStockMedicines.slice(0, 5).map((medicine) => {
                const isOutOfStock = medicine.quantity === 0;
                return (
                  <div 
                    key={medicine.id} 
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg border",
                      isOutOfStock 
                        ? "bg-destructive/10 border-destructive/30" 
                        : "bg-warning/5 border-warning/20"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        isOutOfStock ? "bg-destructive/20" : "bg-warning/10"
                      )}>
                        <Pill className={cn(
                          "w-5 h-5",
                          isOutOfStock ? "text-destructive" : "text-warning"
                        )} />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{medicine.name}</p>
                        <p className="text-sm text-muted-foreground">{medicine.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "font-semibold",
                        isOutOfStock ? "text-destructive" : "text-warning"
                      )}>
                        {isOutOfStock ? 'Out of Stock' : `${medicine.quantity} left`}
                      </p>
                      <p className="text-xs text-muted-foreground">Min: {medicine.low_stock_threshold}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
