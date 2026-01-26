import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Download,
  Ticket,
  CreditCard
} from 'lucide-react';
import { usePatients, useMarkAttended, useUpdatePatient } from '@/hooks/usePatients';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { downloadPatientCard, printTokenTicket } from '@/lib/patientCard';

export default function PatientsList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewPatient, setViewPatient] = useState<any>(null);
  const [editPatient, setEditPatient] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    age: '',
    phone: '',
    health_problem: '',
  });

  const { data: patients, isLoading, error } = usePatients();
  const markAttended = useMarkAttended();
  const updatePatient = useUpdatePatient();
  const queryClient = useQueryClient();

  // Filter only today's patients who are NOT attended (attended patients move to All Patients)
  const today = new Date().toISOString().split('T')[0];
  const todayPatients = (patients || [])
    .filter((patient: any) => patient.admission_date === today && patient.status !== 'attended')
    .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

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

  const handleMarkAsPaid = async (patient: any) => {
    try {
      await updatePatient.mutateAsync({ id: patient.id, is_paid: true });
      
      // Record the consultation fee as an earning if there's a fee
      if (patient.consultation_fee && patient.consultation_fee > 0) {
        await supabase
          .from('earnings')
          .insert({
            type: 'consultation',
            amount: patient.consultation_fee,
            description: `Consultation fee for ${patient.full_name} (${patient.patient_id})`,
            patient_id: patient.id,
          });
        
        queryClient.invalidateQueries({ queryKey: ['earnings'] });
        queryClient.invalidateQueries({ queryKey: ['earnings-stats'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      }
      
      toast.success('Patient marked as paid');
    } catch (error: any) {
      toast.error('Failed to update payment status: ' + error.message);
    }
  };

  const handleOpenEdit = (patient: any) => {
    setEditForm({
      full_name: patient.full_name,
      age: patient.age.toString(),
      phone: patient.phone,
      health_problem: patient.health_problem,
    });
    setEditPatient(patient);
  };

  const handleSaveEdit = async () => {
    if (!editPatient) return;
    
    try {
      await updatePatient.mutateAsync({
        id: editPatient.id,
        full_name: editForm.full_name,
        age: parseInt(editForm.age),
        phone: editForm.phone,
        health_problem: editForm.health_problem,
      });
      toast.success('Patient updated successfully');
      setEditPatient(null);
    } catch (error: any) {
      toast.error('Failed to update: ' + error.message);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Get token number for a patient (1-based index for today)
  const getTokenNumber = (patientId: string) => {
    const index = todayPatients.findIndex((p: any) => p.id === patientId);
    return index + 1;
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
                  <th>Token</th>
                  <th>Name</th>
                  <th>Age/Gender</th>
                  <th>Fee</th>
                  <th>Payment</th>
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
                      <td>
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                          {getTokenNumber(patient.id)}
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-col">
                          <span className="font-medium">{patient.full_name}</span>
                          <span className="text-xs text-muted-foreground">{patient.patient_id}</span>
                        </div>
                      </td>
                      <td>
                        {patient.age} / {patient.gender.charAt(0).toUpperCase()}
                      </td>
                      <td className="text-muted-foreground">
                        {patient.consultation_fee ? `₹${patient.consultation_fee}` : '-'}
                      </td>
                      <td>
                        <span className={cn(
                          "badge-status",
                          patient.is_paid ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                        )}>
                          {patient.is_paid ? 'Paid' : 'Unpaid'}
                        </span>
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
                            {!patient.is_paid && (
                              <DropdownMenuItem 
                                className="gap-2"
                                onClick={() => handleMarkAsPaid(patient)}
                              >
                                <CreditCard className="w-4 h-4" />
                                Mark as Paid
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem 
                              className="gap-2"
                              onClick={() => printTokenTicket({
                                ...patient,
                                token_number: getTokenNumber(patient.id)
                              })}
                            >
                              <Ticket className="w-4 h-4" />
                              Print Token
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-2"
                              onClick={() => downloadPatientCard({
                                ...patient,
                                token_number: getTokenNumber(patient.id)
                              })}
                            >
                              <Download className="w-4 h-4" />
                              Download Card
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-2"
                              onClick={() => setViewPatient(patient)}
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-2"
                              onClick={() => handleOpenEdit(patient)}
                            >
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

      {/* View Patient Dialog */}
      <Dialog open={!!viewPatient} onOpenChange={() => setViewPatient(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Patient Details</DialogTitle>
          </DialogHeader>
          {viewPatient && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl">
                  {getTokenNumber(viewPatient.id)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{viewPatient.full_name}</h3>
                  <p className="text-sm text-muted-foreground">{viewPatient.patient_id}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="font-medium">{viewPatient.age} years</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize">{viewPatient.gender}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{viewPatient.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span className={cn(
                    "badge-status",
                    viewPatient.status === 'attended' && "badge-attended",
                    viewPatient.status === 'not_attended' && "badge-not-attended"
                  )}>
                    {viewPatient.status === 'not_attended' ? 'Not Attended' : 'Attended'}
                  </span>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-1">Health Problem</p>
                <p className="font-medium">{viewPatient.health_problem}</p>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-1">Registration Date</p>
                <p className="font-medium">
                  {new Date(viewPatient.admission_date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Patient Dialog */}
      <Dialog open={!!editPatient} onOpenChange={() => setEditPatient(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Patient</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit_name">Full Name</Label>
              <Input
                id="edit_name"
                value={editForm.full_name}
                onChange={(e) => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_age">Age</Label>
                <Input
                  id="edit_age"
                  type="number"
                  value={editForm.age}
                  onChange={(e) => setEditForm(prev => ({ ...prev, age: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_phone">Phone</Label>
                <Input
                  id="edit_phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_health">Health Problem</Label>
              <Textarea
                id="edit_health"
                value={editForm.health_problem}
                onChange={(e) => setEditForm(prev => ({ ...prev, health_problem: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setEditPatient(null)}>
                Cancel
              </Button>
              <Button 
                className="btn-medical" 
                onClick={handleSaveEdit}
                disabled={updatePatient.isPending}
              >
                {updatePatient.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
