import { forwardRef } from 'react';
import { Pill } from 'lucide-react';

interface PrescriptionMedicine {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
}

interface Prescription {
  id: string;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  notes?: string;
  medicines: PrescriptionMedicine[];
  createdAt: string | Date;
}

interface PrescriptionPrintViewProps {
  prescription: Prescription;
}

export const PrescriptionPrintView = forwardRef<HTMLDivElement, PrescriptionPrintViewProps>(
  ({ prescription }, ref) => {
    return (
      <div 
        ref={ref}
        className="prescription-print-view hidden print:block bg-white text-black p-8 min-h-[297mm] w-[210mm] mx-auto"
      >
        {/* Hospital Header */}
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-bold uppercase tracking-wide">Medical Prescription</h1>
          <p className="text-sm mt-1">Hospital Management System</p>
        </div>

        {/* Patient & Doctor Info */}
        <div className="grid grid-cols-2 gap-8 mb-6 text-sm">
          <div className="space-y-2">
            <div className="flex">
              <span className="font-semibold w-24">Patient:</span>
              <span>{prescription.patientName}</span>
            </div>
            <div className="flex">
              <span className="font-semibold w-24">Date:</span>
              <span>{new Date(prescription.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}</span>
            </div>
          </div>
          <div className="space-y-2 text-right">
            <div className="flex justify-end">
              <span className="font-semibold w-24 text-left">Doctor:</span>
              <span className="text-left w-32">{prescription.doctorName}</span>
            </div>
            <div className="flex justify-end">
              <span className="font-semibold w-24 text-left">Rx ID:</span>
              <span className="text-left w-32 font-mono text-xs">{prescription.id.slice(0, 8)}</span>
            </div>
          </div>
        </div>

        {/* Diagnosis */}
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded">
          <p className="font-semibold text-sm uppercase tracking-wide mb-1">Diagnosis</p>
          <p className="text-base">{prescription.diagnosis}</p>
        </div>

        {/* Notes */}
        {prescription.notes && (
          <div className="mb-6">
            <p className="font-semibold text-sm uppercase tracking-wide mb-1">Clinical Notes</p>
            <p className="text-sm text-gray-700">{prescription.notes}</p>
          </div>
        )}

        {/* Rx Symbol */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-3xl font-serif italic font-bold">℞</span>
          <span className="text-sm font-semibold uppercase tracking-wide">Prescribed Medicines</span>
        </div>

        {/* Medicines Table */}
        <table className="w-full border-collapse mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="text-left py-2 font-semibold">#</th>
              <th className="text-left py-2 font-semibold">Medicine</th>
              <th className="text-left py-2 font-semibold">Dosage</th>
              <th className="text-left py-2 font-semibold">Frequency</th>
              <th className="text-left py-2 font-semibold">Duration</th>
              <th className="text-right py-2 font-semibold">Qty</th>
            </tr>
          </thead>
          <tbody>
            {prescription.medicines.map((med, index) => (
              <tr key={index} className="border-b border-gray-300">
                <td className="py-3">{index + 1}</td>
                <td className="py-3 font-medium">{med.medicineName}</td>
                <td className="py-3">{med.dosage}</td>
                <td className="py-3">{med.frequency}</td>
                <td className="py-3">{med.duration}</td>
                <td className="py-3 text-right">{med.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Instructions */}
        <div className="mb-12 p-4 border border-dashed border-gray-400 rounded text-sm">
          <p className="font-semibold mb-2">Instructions:</p>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li>Take medicines as prescribed</li>
            <li>Complete the full course of medication</li>
            <li>Consult doctor if any adverse reactions occur</li>
          </ul>
        </div>

        {/* Footer with Signature */}
        <div className="absolute bottom-8 left-8 right-8">
          <div className="flex justify-between items-end pt-4 border-t border-gray-300">
            <div className="text-xs text-gray-500">
              <p>Generated on: {new Date().toLocaleString()}</p>
              <p>Prescription ID: {prescription.id}</p>
            </div>
            <div className="text-center">
              <div className="w-40 border-b border-black mb-2 h-12"></div>
              <p className="font-semibold">{prescription.doctorName}</p>
              <p className="text-xs text-gray-600">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PrescriptionPrintView.displayName = 'PrescriptionPrintView';
