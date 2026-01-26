import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Eye,
  Stethoscope,
  CheckCircle,
  Loader2,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePatients, useMarkAttended } from '@/hooks/usePatients';
import { toast } from 'sonner';

export default function DoctorPatients() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: patients, isLoading: patientsLoading } = usePatients();
  const markAttended = useMarkAttended();
  
  // Filter only today's not-attended patients
  const today = new Date().toISOString().split('T')[0];
  const notAttendedPatients = (patients || []).filter(p => 
    p.admission_date === today && p.status === 'not_attended'
  );

  const filteredPatients = notAttendedPatients.filter(patient => 
    patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.patient_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMarkAttended = async (patientId: string) => {
    try {
      await markAttended.mutateAsync(patientId);
      toast.success('Patient marked as attended');
    } catch (error: any) {
      toast.error('Failed to update status: ' + error.message);
    }
  };

  if (patientsLoading) {
    return (
      <MainLayout requiredRoles={['doctor']}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRoles={['doctor']}>
      <PageHeader 
        title="Today's Patients"
        description={`${notAttendedPatients.length} patients waiting to be attended`}
      />

      {/* Search */}
      <div className="card-medical p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Patient Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.length === 0 ? (
          <div className="col-span-full text-center py-12 card-medical">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No waiting patients</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search' : 'All patients have been attended today'}
            </p>
          </div>
        ) : (
          filteredPatients.map((patient) => (
            <div key={patient.id} className="card-medical p-6 group hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-warning/10 text-warning flex items-center justify-center text-lg font-semibold">
                    {patient.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{patient.full_name}</h3>
                    <p className="text-sm text-muted-foreground font-mono">{patient.patient_id}</p>
                  </div>
                </div>
                <span className="badge-status badge-not-attended">
                  Not Attended
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Age / Gender</span>
                  <span className="font-medium">{patient.age} / {patient.gender?.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{patient.phone}</span>
                </div>
                <div className="pt-3 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-1">Health Problem</p>
                  <p className="text-sm font-medium text-foreground line-clamp-2">
                    {patient.health_problem}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="gap-2 text-sm">
                  <Eye className="w-4 h-4" />
                  View Details
                </Button>
                <Button 
                  className="gap-2 text-sm btn-medical"
                  onClick={() => handleMarkAttended(patient.id)}
                  disabled={markAttended.isPending}
                >
                  {markAttended.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Mark Attended
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      <div className="mt-6 card-medical p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Showing {filteredPatients.length} of {notAttendedPatients.length} waiting patients
          </span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-warning animate-pulse" />
            <span className="text-warning font-medium">{notAttendedPatients.length} waiting</span>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
