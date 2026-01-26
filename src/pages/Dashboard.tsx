import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Users, 
  UserPlus, 
  Stethoscope, 
  DollarSign, 
  Pill, 
  AlertTriangle,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { usePatients } from '@/hooks/usePatients';
import { useLowStockMedicines } from '@/hooks/useMedicines';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: patients, isLoading: patientsLoading } = usePatients();
  const { data: lowStockMedicines } = useLowStockMedicines();

  const recentPatients = patients?.slice(0, 5) || [];

  // Mock chart data - in production, fetch from API
  const earningsData = [
    { month: 'Jan', consultation: 4000, admission: 6000, medicine: 1500 },
    { month: 'Feb', consultation: 4500, admission: 5500, medicine: 1800 },
    { month: 'Mar', consultation: 5000, admission: 7000, medicine: 2000 },
    { month: 'Apr', consultation: 4800, admission: 6500, medicine: 1700 },
    { month: 'May', consultation: 5200, admission: 7500, medicine: 2200 },
    { month: 'Jun', consultation: 5500, admission: 8000, medicine: 2500 },
  ];

  const patientTrend = [
    { day: 'Mon', admissions: 5, discharges: 3 },
    { day: 'Tue', admissions: 7, discharges: 4 },
    { day: 'Wed', admissions: 4, discharges: 6 },
    { day: 'Thu', admissions: 8, discharges: 5 },
    { day: 'Fri', admissions: 6, discharges: 4 },
    { day: 'Sat', admissions: 3, discharges: 2 },
    { day: 'Sun', admissions: 2, discharges: 3 },
  ];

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
          {new Date().toLocaleDateString('en-US', { 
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
            value={`$${(stats?.monthlyEarnings || 0).toLocaleString()}`}
            subtitle={`Total: $${(stats?.totalEarnings || 0).toLocaleString()}`}
            icon={DollarSign}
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Earnings Chart - Admin Only */}
        {user?.role === 'receptionist' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Revenue Overview</h3>
                <p className="text-sm text-muted-foreground">Monthly breakdown by category</p>
              </div>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={earningsData}>
                <defs>
                  <linearGradient id="colorConsultation" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAdmission" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(175, 70%, 41%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(175, 70%, 41%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 20%, 90%)" />
                <XAxis dataKey="month" stroke="hsl(160, 15%, 45%)" fontSize={12} />
                <YAxis stroke="hsl(160, 15%, 45%)" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'hsl(0, 0%, 100%)', 
                    border: '1px solid hsl(160, 20%, 90%)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                  }}
                />
                <Area type="monotone" dataKey="consultation" stroke="hsl(160, 84%, 39%)" fillOpacity={1} fill="url(#colorConsultation)" />
                <Area type="monotone" dataKey="admission" stroke="hsl(175, 70%, 41%)" fillOpacity={1} fill="url(#colorAdmission)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Patient Trend Chart */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Patient Activity</h3>
              <p className="text-sm text-muted-foreground">Weekly admissions & discharges</p>
            </div>
            <Users className="w-5 h-5 text-primary" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={patientTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 20%, 90%)" />
              <XAxis dataKey="day" stroke="hsl(160, 15%, 45%)" fontSize={12} />
              <YAxis stroke="hsl(160, 15%, 45%)" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(0, 0%, 100%)', 
                  border: '1px solid hsl(160, 20%, 90%)',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                }}
              />
              <Legend />
              <Bar dataKey="admissions" fill="hsl(160, 84%, 39%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="discharges" fill="hsl(160, 40%, 70%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* For non-admin, show quick actions */}
        {user?.role === 'doctor' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
                <p className="text-sm text-muted-foreground">Frequently used features</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: UserPlus, label: 'New Patient', href: '/patients/new' },
                { icon: Stethoscope, label: 'My Patients', href: '/doctor/patients' },
                { icon: Pill, label: 'Medicines', href: '/medicines' },
                { icon: Users, label: 'View All', href: '/patients' },
              ].map((action, i) => (
                <Link 
                  key={i}
                  to={action.href}
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <action.icon className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                    <p className="text-xs text-muted-foreground mt-1">
                      {patient.assignedDoctorName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Medicines - Admin Only */}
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
                {lowStockMedicines.map((medicine) => (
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

        {/* Today's Schedule for non-admin */}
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
