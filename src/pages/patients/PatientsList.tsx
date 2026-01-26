import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  UserPlus, 
  Filter, 
  Printer, 
  MoreVertical,
  Eye,
  Edit,
  CheckCircle,
  Loader2,
  Download
} from 'lucide-react';
import { usePatients, useMarkAttended } from '@/hooks/usePatients';
import { downloadPatientCard } from '@/lib/patientCard';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function PatientsList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: patients, isLoading, error } = usePatients();
  const markAttended = useMarkAttended();

  // Filter only today's patients
  const today = new Date().toISOString().split('T')[0];
  const todayPatients = (patients || []).filter((patient: any) => 
    patient.admission_date === today
  );

  const filteredPatients = todayPatients.filter((patient: any) => {
    const matchesSearch = patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         patient.patient_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         patient.phone.includes(searchQuery);
    
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleMarkAttended = async (patientId: string) => {
    try {
      await markAttended.mutateAsync(patientId);
      toast.success('Patient marked as attended');
    } catch (error: any) {
      toast.error('Failed to update status: ' + error.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (error) {
    return (
      <MainLayout requiredRoles={['admin', 'receptionist']}>
        <div className="text-center py-12 text-destructive">
          Error loading patients: {(error as Error).message}
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader 
        title="Today's Patients"
        description={`Patients registered on ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`}
      >
        <Link to="/patients/all">
          <Button variant="outline" className="gap-2">
            View All Patients
          </Button>
        </Link>
        <Button variant="outline" onClick={handlePrint} className="gap-2 no-print">
          <Printer className="w-4 h-4" />
          Print
        </Button>
        <Link to="/patients/new">
          <Button className="gap-2 btn-medical">
            <UserPlus className="w-4 h-4" />
            Add Patient
          </Button>
        </Link>
      </PageHeader>

      {/* Filters */}
      <div className="card-medical p-4 mb-6 no-print">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, ID, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="attended">Attended</SelectItem>
              <SelectItem value="not_attended">Not Attended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Patients Table */}
      <div className="card-medical overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <table className="table-medical">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Age/Gender</th>
                  <th>Phone</th>
                  <th>Health Problem</th>
                  <th>Status</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">
                      No patients registered today
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((patient: any) => (
                    <tr key={patient.id}>
                      <td className="font-mono text-primary font-medium">
                        {patient.patient_id}
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
                            {patient.full_name.charAt(0)}
                          </div>
                          <span className="font-medium">{patient.full_name}</span>
                        </div>
                      </td>
                      <td>
                        {patient.age} / {patient.gender.charAt(0).toUpperCase()}
                      </td>
                      <td className="text-muted-foreground">{patient.phone}</td>
                      <td className="max-w-[200px] truncate" title={patient.health_problem}>
                        {patient.health_problem}
                      </td>
                      <td>
                        <span className={cn(
                          "badge-status",
                          patient.status === 'attended' && "badge-attended",
                          patient.status === 'not_attended' && "badge-not-attended"
                        )}>
                          {patient.status === 'not_attended' ? 'Not Attended' : 'Attended'}
                        </span>
                      </td>
                      <td className="no-print">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {patient.status === 'not_attended' && (
                              <DropdownMenuItem 
                                className="gap-2"
                                onClick={() => handleMarkAttended(patient.id)}
                              >
                                <CheckCircle className="w-4 h-4" />
                                Mark as Attended
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem 
                              className="gap-2"
                              onClick={() => downloadPatientCard(patient)}
                            >
                              <Download className="w-4 h-4" />
                              Download Card
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2">
                              <Eye className="w-4 h-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2">
                              <Edit className="w-4 h-4" />
                              Edit Patient
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground no-print">
        <p>
          Showing {filteredPatients.length} of {todayPatients.length} today's patients
        </p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            Attended: {todayPatients.filter((p: any) => p.status === 'attended').length}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-warning" />
            Not Attended: {todayPatients.filter((p: any) => p.status === 'not_attended').length}
          </span>
        </div>
      </div>
    </MainLayout>
  );
}
