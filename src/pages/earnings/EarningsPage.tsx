import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Printer, 
  DollarSign,
  TrendingUp,
  Calendar,
  CreditCard,
  Building2,
  Pill,
  Download
} from 'lucide-react';
import { mockEarnings, getEarningsChartData } from '@/data/mockData';
import { cn } from '@/lib/utils';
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

  const earningsData = getEarningsChartData();

  // Calculate totals
  const totalEarnings = mockEarnings.reduce((sum, e) => sum + e.amount, 0);
  const consultationTotal = mockEarnings.filter(e => e.type === 'consultation').reduce((sum, e) => sum + e.amount, 0);
  const admissionTotal = mockEarnings.filter(e => e.type === 'admission').reduce((sum, e) => sum + e.amount, 0);
  const medicineTotal = mockEarnings.filter(e => e.type === 'medicine').reduce((sum, e) => sum + e.amount, 0);

  const pieData = [
    { name: 'Consultation', value: consultationTotal, color: 'hsl(160, 84%, 39%)' },
    { name: 'Admission', value: admissionTotal, color: 'hsl(175, 70%, 41%)' },
    { name: 'Medicine', value: medicineTotal, color: 'hsl(160, 40%, 60%)' },
  ];

  const handlePrint = () => {
    window.print();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'consultation': return CreditCard;
      case 'admission': return Building2;
      case 'medicine': return Pill;
      default: return DollarSign;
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

  return (
    <MainLayout requiredRoles={['receptionist']}>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Earnings"
          value={`$${totalEarnings.toLocaleString()}`}
          subtitle="All time revenue"
          icon={DollarSign}
          variant="primary"
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Consultation Fees"
          value={`$${consultationTotal.toLocaleString()}`}
          subtitle={`${mockEarnings.filter(e => e.type === 'consultation').length} consultations`}
          icon={CreditCard}
          variant="default"
        />
        <StatCard
          title="Admission Charges"
          value={`$${admissionTotal.toLocaleString()}`}
          subtitle={`${mockEarnings.filter(e => e.type === 'admission').length} admissions`}
          icon={Building2}
          variant="default"
        />
        <StatCard
          title="Medicine Billing"
          value={`$${medicineTotal.toLocaleString()}`}
          subtitle={`${mockEarnings.filter(e => e.type === 'medicine').length} transactions`}
          icon={Pill}
          variant="default"
        />
      </div>

      {/* Filters */}
      <div className="card-medical p-4 mb-6 no-print">
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={dateRange} onValueChange={(v: any) => setDateRange(v)}>
            <SelectTrigger className="w-full md:w-[180px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full md:w-[180px]"
            placeholder="Start date"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full md:w-[180px]"
            placeholder="End date"
          />
          <Button variant="outline" className="md:ml-auto">
            Apply Filter
          </Button>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Trend */}
        <div className="lg:col-span-2 card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Revenue Trend</h3>
              <p className="text-sm text-muted-foreground">Monthly breakdown</p>
            </div>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={earningsData}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0}/>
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
              <Area 
                type="monotone" 
                dataKey="consultation" 
                stackId="1"
                stroke="hsl(160, 84%, 39%)" 
                fill="hsl(160, 84%, 39%)"
                fillOpacity={0.6}
              />
              <Area 
                type="monotone" 
                dataKey="admission" 
                stackId="1"
                stroke="hsl(175, 70%, 41%)" 
                fill="hsl(175, 70%, 41%)"
                fillOpacity={0.6}
              />
              <Area 
                type="monotone" 
                dataKey="medicine" 
                stackId="1"
                stroke="hsl(160, 40%, 60%)" 
                fill="hsl(160, 40%, 60%)"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Distribution */}
        <div className="card-medical p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Distribution</h3>
              <p className="text-sm text-muted-foreground">By category</p>
            </div>
          </div>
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
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                contentStyle={{ 
                  background: 'hsl(0, 0%, 100%)', 
                  border: '1px solid hsl(160, 20%, 90%)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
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
              {mockEarnings.map((earning) => {
                const Icon = getTypeIcon(earning.type);
                return (
                  <tr key={earning.id}>
                    <td className="text-muted-foreground">
                      {new Date(earning.date).toLocaleDateString()}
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
                    <td className="text-muted-foreground">{earning.patientName || '-'}</td>
                    <td className="font-semibold text-success">+${earning.amount.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
}
