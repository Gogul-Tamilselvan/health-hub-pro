import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Printer, 
  IndianRupee,
  TrendingUp,
  Calendar,
  CreditCard,
  Building2,
  Pill,
  Download,
  Loader2
} from 'lucide-react';
import { useEarnings, useEarningsStats } from '@/hooks/useEarnings';
import { cn } from '@/lib/utils';
import { formatCurrency, currencyWithSymbol } from '@/lib/currency';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function EarningsPage() {
  const [dateRange, setDateRange] = useState<'daily' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'consultation' | 'admission' | 'medicine'>('all');

  const { data: earnings, isLoading } = useEarnings(startDate || undefined, endDate || undefined);
  const { data: stats } = useEarningsStats();

  const totalEarnings = stats?.total || 0;
  const consultationTotal = stats?.byType?.consultation || 0;
  const admissionTotal = stats?.byType?.admission || 0;
  const medicineTotal = stats?.byType?.medicine || 0;

  const pieData = [
    { name: 'Consultation', value: consultationTotal, color: 'hsl(160, 84%, 39%)' },
    { name: 'Admission', value: admissionTotal, color: 'hsl(175, 70%, 41%)' },
    { name: 'Medicine', value: medicineTotal, color: 'hsl(160, 40%, 60%)' },
  ].filter(item => item.value > 0);

  const handlePrint = () => {
    window.print();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'consultation': return CreditCard;
      case 'admission': return Building2;
      case 'medicine': return Pill;
      default: return IndianRupee;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'consultation': return 'text-primary bg-primary/10';
      case 'admission': return 'text-accent bg-accent/10';
      case 'medicine': return 'text-success bg-success/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  // Filter earnings by type
  const filteredEarnings = (earnings || []).filter(earning => 
    typeFilter === 'all' || earning.type === typeFilter
  );

  if (isLoading) {
    return (
      <MainLayout requiredRoles={['receptionist', 'doctor']}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRoles={['receptionist', 'doctor']}>
      <PageHeader 
        title="Earnings & Finance"
        description="Track hospital revenue and financial reports"
      >
        <Button variant="outline" className="gap-2 no-print">
          <Download className="w-4 h-4" />
          Export
        </Button>
        <Button variant="outline" onClick={handlePrint} className="gap-2 no-print">
          <Printer className="w-4 h-4" />
          Print Report
        </Button>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-6 md:mb-8">
        <StatCard
          title="Total Earnings"
          value={formatCurrency(totalEarnings)}
          subtitle="All time revenue"
          icon={IndianRupee}
          variant="primary"
        />
        <StatCard
          title="Consultation"
          value={formatCurrency(consultationTotal)}
          subtitle="Fees"
          icon={CreditCard}
          variant="default"
        />
        <StatCard
          title="Admission"
          value={formatCurrency(admissionTotal)}
          subtitle="Charges"
          icon={Building2}
          variant="default"
        />
        <StatCard
          title="Medicine"
          value={formatCurrency(medicineTotal)}
          subtitle="Sales"
          icon={Pill}
          variant="default"
        />
      </div>

      {/* Filters */}
      <div className="card-medical p-3 sm:p-4 mb-4 sm:mb-6 no-print">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-4">
          <Select value={dateRange} onValueChange={(v: any) => setDateRange(v)}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <Calendar className="w-4 h-4 mr-2 hidden sm:block" />
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          <Select 
            value={typeFilter} 
            onValueChange={(value: string) => {
              setTypeFilter(value as 'all' | 'consultation' | 'admission' | 'medicine');
            }}
          >
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="consultation">Consultation</SelectItem>
              <SelectItem value="admission">Admission</SelectItem>
              <SelectItem value="medicine">Medicine</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full sm:w-[140px]"
            placeholder="Start date"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full sm:w-[140px]"
            placeholder="End date"
          />
          <Button 
            variant="outline" 
            className="col-span-2 sm:col-span-1 sm:ml-auto"
            onClick={() => {
              setStartDate('');
              setEndDate('');
              setTypeFilter('all');
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Distribution */}
        <div className="lg:col-span-2 card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Revenue Distribution</h3>
              <p className="text-sm text-muted-foreground">By category</p>
            </div>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No earnings data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), '']}
                  contentStyle={{ 
                    background: 'hsl(0, 0%, 100%)', 
                    border: '1px solid hsl(160, 20%, 90%)',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Summary */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Summary</h3>
              <p className="text-sm text-muted-foreground">Quick stats</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-primary/10">
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-primary">{formatCurrency(totalEarnings)}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">This Month</p>
              <p className="text-xl font-semibold">{formatCurrency(stats?.monthlyTotal || 0)}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-xl font-semibold">{filteredEarnings?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card-medical overflow-hidden">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recent Transactions</h3>
          <p className="text-sm text-muted-foreground">Latest financial activities</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table-medical">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Patient</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {!filteredEarnings || filteredEarnings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filteredEarnings.map((earning) => {
                  const Icon = getTypeIcon(earning.type);
                  return (
                    <tr key={earning.id}>
                      <td className="text-muted-foreground">
                        {new Date(earning.date).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", getTypeColor(earning.type))}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="capitalize font-medium">{earning.type}</span>
                        </div>
                      </td>
                      <td>{earning.description}</td>
                      <td className="text-muted-foreground">
                        {earning.patients?.full_name || '-'}
                      </td>
                      <td className="font-semibold text-success">
                        +{formatCurrency(earning.amount)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
}
