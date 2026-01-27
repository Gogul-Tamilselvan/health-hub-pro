import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Plus,
  Trash2,
  Printer,
  Receipt,
  Loader2,
  Search,
  Save
} from 'lucide-react';
import { usePatients } from '@/hooks/usePatients';
import { useMedicines } from '@/hooks/useMedicines';
import { formatCurrency } from '@/lib/currency';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface BillItem {
  id: string;
  medicine_id: string;
  medicine_name: string;
  quantity: number;
  price_per_unit: number;
  total: number;
}

export default function BillingPage() {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [medicineSearch, setMedicineSearch] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [isSaving, setIsSaving] = useState(false);
  const [savedBillNumber, setSavedBillNumber] = useState<string | null>(null);

  const { data: patients, isLoading: patientsLoading } = usePatients();
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();

  const today = new Date().toISOString().split('T')[0];
  const todayPatients = (patients || []).filter((p: any) => p.admission_date === today);

  const filteredPatients = todayPatients.filter((p: any) =>
    p.full_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.patient_id.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const filteredMedicines = (medicines || []).filter((m: any) =>
    m.name.toLowerCase().includes(medicineSearch.toLowerCase())
  );

  const selectedPatient = todayPatients.find((p: any) => p.id === selectedPatientId);

  const totalAmount = useMemo(
    () => billItems.reduce((sum, item) => sum + item.total, 0),
    [billItems]
  );

  // ===================== POS PRINT ======================
  const handlePrintBill = async () => {
    if (!selectedPatient) {
      toast.error('Please select patient');
      return;
    }

    if (billItems.length === 0) {
      toast.error('Please add medicine');
      return;
    }

    const displayBillNumber = savedBillNumber || 'DRAFT';

    const billHTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>POS Bill</title>

<style>
@page {
  size: 80mm auto;
  margin: 0;
}

body {
  width: 80mm;
  margin: 0;
  padding: 6mm;
  font-family: Arial, sans-serif;
  font-size: 11px;
}

.center { text-align: center; }
.bold { font-weight: bold; }

hr {
  border: none;
  border-top: 1px dashed #000;
  margin: 6px 0;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 10px;
}

th, td {
  padding: 3px 0;
}

.right {
  text-align: right;
}

.footer {
  text-align: center;
  font-size: 9px;
  margin-top: 10px;
}
</style>
</head>

<body>

<div class="center bold">
100 YEARS MEERA MOHIDEEN MEMORIAL<br/>
SIDDHA FARM
</div>

<div class="center">
Cell: 9585747555
</div>

<hr/>

<div>
Bill No: ${displayBillNumber}<br/>
Date: ${new Date().toLocaleDateString('en-IN')}
</div>

<hr/>

<div>
Patient: ${selectedPatient.full_name}<br/>
ID: ${selectedPatient.patient_id}
</div>

<hr/>

<table>
<thead>
<tr>
<th>Item</th>
<th class="right">Amount</th>
</tr>
</thead>
<tbody>
${billItems.map((item) => `
<tr>
<td>${item.medicine_name} × ${item.quantity}</td>
<td class="right">₹ ${item.total.toFixed(2)}</td>
</tr>
`).join('')}
</tbody>
</table>

<hr/>

<div class="bold">
TOTAL : ₹ ${totalAmount.toFixed(2)}
</div>

<hr/>

<div class="footer">
Thank you 🙏<br/>
Get well soon
</div>

<script>
window.onload = function () {
  window.print();
};
</script>

</body>
</html>
`;

    const blob = new Blob([billHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    const printWindow = window.open(url, '_blank', 'width=320,height=600');

    if (printWindow) {
      printWindow.onafterprint = () => {
        printWindow.close();
        URL.revokeObjectURL(url);
      };
    }
  };
  // ======================================================

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader
        title="Medicine Billing"
        description="POS Printer Billing"
      />

      <div className="p-6">
        <Button remember onClick={handlePrintBill}>
          <Printer className="w-4 h-4 mr-2" />
          Print POS Bill
        </Button>
      </div>
    </MainLayout>
  );
}
