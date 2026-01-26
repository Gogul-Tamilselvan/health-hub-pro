import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  FileText,
  Eye,
  Stethoscope,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { mockPatients, mockDoctors } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

export default function DoctorPatients() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Get doctor info - in real app, would use user ID to get doctor
  const currentDoctor = mockDoctors[0]; // Dr. John Smith
  
  // Filter patients assigned to current doctor
  const myPatients = mockPatients.filter(p => 
    p.assignedDoctorId === currentDoctor.id && p.status !== 'discharged'
  );

  const filteredPatients = myPatients.filter(patient => 
    patient.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.patientId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout requiredRoles={['doctor']}>
      <PageHeader 
        title="My Patients"
        description={`You have ${myPatients.length} active patients under your care`}
      >
        <Button variant="outline" className="gap-2">
          <FileText className="w-4 h-4" />
          New Prescription
        </Button>
      </PageHeader>

      {/* Search */}
      <div className="card-medical p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search your patients..."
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
            <Stethoscope className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No patients found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search' : 'No patients are currently assigned to you'}
            </p>
          </div>
        ) : (
          filteredPatients.map((patient) => (
            <div key={patient.id} className="card-medical p-6 group hover:shadow-medical-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold",
                    patient.status === 'critical' ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
                  )}>
                    {patient.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{patient.fullName}</h3>
                    <p className="text-sm text-muted-foreground font-mono">{patient.patientId}</p>
                  </div>
                </div>
                <span className={cn(
                  "badge-status capitalize",
                  patient.status === 'admitted' && "badge-admitted",
                  patient.status === 'critical' && "badge-critical"
                )}>
                  {patient.status === 'critical' && <AlertCircle className="w-3 h-3 mr-1" />}
                  {patient.status}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Age / Gender</span>
                  <span className="font-medium">{patient.age} / {patient.gender}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Admitted</span>
                  <span className="font-medium">
                    {new Date(patient.admissionDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="pt-3 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-1">Health Problem</p>
                  <p className="text-sm font-medium text-foreground line-clamp-2">
                    {patient.healthProblem}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="gap-2 text-sm">
                  <Eye className="w-4 h-4" />
                  View Details
                </Button>
                <Button className="gap-2 text-sm btn-medical">
                  <FileText className="w-4 h-4" />
                  Prescribe
                </Button>
              </div>

              {patient.status === 'admitted' && (
                <Button 
                  variant="ghost" 
                  className="w-full mt-3 gap-2 text-success hover:text-success hover:bg-success/10"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark as Discharged
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </MainLayout>
  );
}
