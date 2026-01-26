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
import { getDashboardStats, getEarningsChartData, getPatientTrendData, mockPatients, mockMedicines } from '@/data/mockData';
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

export default function Dashboard() {
  const { user } = useAuth();
  const stats = getDashboardStats();
  const earningsData = getEarningsChartData();
  const patientTrend = getPatientTrendData();

  const recentPatients = mockPatients.slice(0, 5);
  const lowStockMedicines = mockMedicines.filter(m => m.quantity <= m.lowStockThreshold);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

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
          value={stats.totalPatients}
          subtitle={`${stats.admittedPatients} currently admitted`}
          icon={Users}
          variant="primary"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Today's Admissions"
          value={stats.todayAdmissions}
          subtitle="New patients today"
          icon={UserPlus}
          variant="success"
        />
        <StatCard
          title="Active Doctors"
          value={stats.activeDoctors}
          subtitle="On duty today"
          icon={Stethoscope}
          variant="default"
        />
        {user?.role === 'admin' && (
          <StatCard
            title="Monthly Earnings"
            value={`$${stats.monthlyEarnings.toLocaleString()}`}
            subtitle={`Total: $${stats.totalEarnings.toLocaleString()}`}
            icon={DollarSign}
            variant="primary"
            trend={{ value: 8, isPositive: true }}
          />
        )}
        {user?.role !== 'admin' && (
          <StatCard
            title="Pending Tasks"
            value={5}
            subtitle="Requires attention"
            icon={AlertTriangle}
            variant="warning"
          />
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Earnings Chart - Admin Only */}
        {user?.role === 'admin' && (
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

        {/* For non-admin, show an additional card */}
        {user?.role !== 'admin' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
                <p className="text-sm text-muted-foreground">Frequently used features</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: UserPlus, label: 'New Patient', color: 'primary' },
                { icon: Stethoscope, label: 'Consultation', color: 'success' },
                { icon: Pill, label: 'Prescription', color: 'warning' },
                { icon: Users, label: 'View Patients', color: 'default' },
              ].map((action, i) => (
                <button 
                  key={i}
                  className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <action.icon className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">{action.label}</span>
                </button>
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
            <a href="/patients" className="text-sm text-primary hover:underline">View all</a>
          </div>
          <div className="space-y-4">
            {recentPatients.map((patient) => (
              <div 
                key={patient.id} 
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                    {patient.fullName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{patient.fullName}</p>
                    <p className="text-sm text-muted-foreground">{patient.patientId}</p>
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
        </div>

        {/* Low Stock Medicines - Admin Only */}
        {user?.role === 'admin' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Low Stock Alert</h3>
                <p className="text-sm text-muted-foreground">Medicines needing restock</p>
              </div>
              <div className="flex items-center gap-2">
                {lowStockMedicines.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                )}
                <a href="/medicines" className="text-sm text-primary hover:underline">View all</a>
              </div>
            </div>
            {lowStockMedicines.length === 0 ? (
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
                      <p className="text-xs text-muted-foreground">Min: {medicine.lowStockThreshold}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* For non-admin, show different content */}
        {user?.role !== 'admin' && (
          <div className="card-medical p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Today's Schedule</h3>
                <p className="text-sm text-muted-foreground">Your appointments</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { time: '09:00 AM', patient: 'James Wilson', type: 'Follow-up' },
                { time: '10:30 AM', patient: 'Sarah Johnson', type: 'Consultation' },
                { time: '02:00 PM', patient: 'Robert Davis', type: 'Check-up' },
              ].map((appt, i) => (
                <div 
                  key={i}
                  className="flex items-center gap-4 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="text-center min-w-[60px]">
                    <p className="text-sm font-medium text-primary">{appt.time}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{appt.patient}</p>
                    <p className="text-sm text-muted-foreground">{appt.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
