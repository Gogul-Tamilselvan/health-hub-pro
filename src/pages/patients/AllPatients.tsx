import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Filter, 
  Printer, 
  MoreVertical,
  Eye,
  Edit,
  Calendar,
  Loader2,
  ArrowLeft,
  Download,
  Trash2
} from 'lucide-react';
import { usePatients, useDeletePatient } from '@/hooks/usePatients';
import { toast } from 'sonner';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function AllPatients() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [deletePatient, setDeletePatient] = useState<any>(null);

  const { data: patients, isLoading, error } = usePatients();
  const deletePatientMutation = useDeletePatient();

  const filteredPatients = (patients || []).filter((patient: any) => {
    const matchesSearch = patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         patient.patient_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         patient.phone.includes(searchQuery);
    
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;
    
    const matchesDate = !dateFilter || patient.admission_date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDeletePatient = async () => {
    if (!deletePatient) return;
    try {
      await deletePatientMutation.mutateAsync(deletePatient.id);
      toast.success('Patient deleted successfully');
      setDeletePatient(null);
    } catch (error: any) {
      toast.error('Failed to delete patient: ' + error.message);
    }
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
        title="All Patients"
        description="Complete patient history and records"
      >
        <Link to="/patients">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Today's Patients
          </Button>
        </Link>
        <Button variant="outline" onClick={handlePrint} className="gap-2 no-print">
          <Printer className="w-4 h-4" />
          Print
        </Button>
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
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-9 w-full md:w-[180px]"
            />
          </div>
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
                  <th>Date</th>
                  <th>Status</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-muted-foreground">
                      No patients found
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
                      <td className="text-muted-foreground">
                        {new Date(patient.admission_date).toLocaleDateString('en-IN')}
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
                            <DropdownMenuItem 
                              className="gap-2 text-destructive focus:text-destructive"
                              onClick={() => setDeletePatient(patient)}
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Patient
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
          Showing {filteredPatients.length} of {patients?.length || 0} total patients
        </p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success" />
            Attended: {(patients || []).filter((p: any) => p.status === 'attended').length}
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-warning" />
            Not Attended: {(patients || []).filter((p: any) => p.status === 'not_attended').length}
          </span>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletePatient} onOpenChange={() => setDeletePatient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Patient</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deletePatient?.full_name}</strong> ({deletePatient?.patient_id})? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeletePatient}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePatientMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
}
