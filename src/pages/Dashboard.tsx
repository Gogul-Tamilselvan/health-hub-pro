import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  UserPlus, 
  Stethoscope, 
  IndianRupee, 
  Pill, 
  AlertTriangle,
  Calendar,
  FileText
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
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted px-4 py-2 rounded-lg">
          <Calendar className="w-4 h-4" />
          {new Date().toLocaleDateString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Patients"
          value={stats?.totalPatients || 0}
          subtitle={`${stats?.admittedPatients || 0} currently admitted`}
          icon={Users}
          variant="primary"
        />
        <StatCard
          title="Today's Admissions"
          value={stats?.todayAdmissions || 0}
          subtitle="New patients today"
          icon={UserPlus}
          variant="success"
        />
        <StatCard
          title="Active Doctors"
          value={stats?.activeDoctors || 0}
          subtitle="On duty"
          icon={Stethoscope}
          variant="default"
        />
        {user?.role === 'receptionist' && (
          <StatCard
            title="Monthly Earnings"
            value={formatCurrency(stats?.monthlyEarnings || 0)}
            subtitle={`Total: ${formatCurrency(stats?.totalEarnings || 0)}`}
            icon={IndianRupee}
            variant="primary"
          />
        )}
        {user?.role === 'doctor' && (
          <StatCard
            title="Low Stock Items"
            value={stats?.lowStockMedicines || 0}
            subtitle="Needs attention"
            icon={AlertTriangle}
            variant="warning"
          />
        )}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Quick Actions */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
              <p className="text-sm text-muted-foreground">Frequently used features</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {user?.role === 'receptionist' ? (
              <>
                <Link 
                  to="/patients/new"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <UserPlus className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Admit Patient</span>
                </Link>
                <Link 
                  to="/patients"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <Users className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">All Patients</span>
                </Link>
                <Link 
                  to="/medicines"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <Pill className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Medicines</span>
                </Link>
                <Link 
                  to="/earnings"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <IndianRupee className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Earnings</span>
                </Link>
              </>
            ) : (
              <>
                <Link 
                  to="/doctor/patients"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <Stethoscope className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">My Patients</span>
                </Link>
                <Link 
                  to="/prescriptions"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <FileText className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">Prescriptions</span>
                </Link>
                <Link 
                  to="/medicines"
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <Pill className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">View Medicines</span>
                </Link>
                <div className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border bg-muted/30">
                  <Calendar className="w-6 h-6 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Schedule</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Recent Patients */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Recent Patients</h3>
              <p className="text-sm text-muted-foreground">Latest admissions</p>
            </div>
            <Link to="/patients" className="text-sm text-primary hover:underline">View all</Link>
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
                      patient.status === 'admitted' && "badge-admitted",
                      patient.status === 'discharged' && "badge-discharged",
                      patient.status === 'critical' && "badge-critical"
                    )}>
                      {patient.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Medicines - Receptionist Only */}
        {user?.role === 'receptionist' && (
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
                {lowStockMedicines.slice(0, 5).map((medicine) => (
                  <div 
                    key={medicine.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <Pill className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{medicine.name}</p>
                        <p className="text-sm text-muted-foreground">{medicine.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-destructive font-semibold">{medicine.quantity} left</p>
                      <p className="text-xs text-muted-foreground">Min: {medicine.low_stock_threshold}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Today's Schedule for doctors */}
        {user?.role === 'doctor' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Today's Schedule</h3>
                <p className="text-sm text-muted-foreground">Your appointments</p>
              </div>
            </div>
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No appointments scheduled</p>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
