import { useState, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Plus, 
  Printer, 
  FileText,
  User,
  Calendar,
  Pill,
  Loader2
} from 'lucide-react';
import { usePrescriptions } from '@/hooks/usePrescriptions';
import { PrescriptionPrintView } from '@/components/prescriptions/PrescriptionPrintView';

export default function PrescriptionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState<any | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const { data: prescriptions, isLoading } = usePrescriptions();

  const filteredPrescriptions = (prescriptions || []).filter(rx => 
    rx.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rx.diagnosis.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePrint = (rx: any) => {
    // Transform to print format
    const printData = {
      id: rx.id,
      patientName: rx.patientName,
      doctorName: rx.doctorName,
      diagnosis: rx.diagnosis,
      notes: rx.notes,
      createdAt: rx.created_at,
      medicines: (rx.prescription_medicines || []).map((med: any) => ({
        medicineName: med.medicines?.name || 'Unknown',
        dosage: med.dosage,
        frequency: med.frequency,
        duration: med.duration,
        quantity: med.quantity,
      })),
    };
    setSelectedPrescription(printData);
    setTimeout(() => window.print(), 100);
  };

  if (isLoading) {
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
        title="Prescriptions"
        description="View and manage patient prescriptions"
      >
        <Button className="gap-2 btn-medical">
          <Plus className="w-4 h-4" />
          New Prescription
        </Button>
      </PageHeader>

      {/* Search */}
      <div className="card-medical p-4 mb-6 no-print">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search prescriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Prescriptions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        {filteredPrescriptions.length === 0 ? (
          <div className="col-span-full text-center py-12 card-medical">
            <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium text-foreground mb-2">No prescriptions found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search' : 'Create your first prescription'}
            </p>
          </div>
        ) : (
          filteredPrescriptions.map((rx) => (
            <div 
              key={rx.id} 
              className="card-medical p-6"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-foreground">{rx.patientName}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {rx.doctorName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(rx.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => handlePrint(rx)}
                >
                  <Printer className="w-4 h-4" />
                  Print
                </Button>
              </div>

              {/* Diagnosis */}
              <div className="mb-4">
                <p className="text-sm font-medium text-muted-foreground mb-1">Diagnosis</p>
                <p className="text-foreground">{rx.diagnosis}</p>
              </div>

              {/* Notes */}
              {rx.notes && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Notes</p>
                  <p className="text-foreground text-sm">{rx.notes}</p>
                </div>
              )}

              {/* Medicines */}
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-3">Prescribed Medicines</p>
                <div className="space-y-3">
                  {(rx.prescription_medicines || []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No medicines prescribed</p>
                  ) : (
                    rx.prescription_medicines.map((med: any) => (
                      <div 
                        key={med.id}
                        className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                      >
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Pill className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground">{med.medicines?.name || 'Unknown'}</p>
                          <div className="flex flex-wrap gap-2 mt-1 text-sm text-muted-foreground">
                            <span className="px-2 py-0.5 rounded bg-background border border-border">
                              {med.dosage}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-background border border-border">
                              {med.frequency}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-background border border-border">
                              {med.duration}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary">
                              Qty: {med.quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Print View - Only visible when printing */}
      {selectedPrescription && (
        <PrescriptionPrintView 
          ref={printRef}
          prescription={selectedPrescription}
        />
      )}
    </MainLayout>
  );
}
