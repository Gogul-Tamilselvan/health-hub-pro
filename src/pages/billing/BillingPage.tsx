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
  const [quantity, setQuantity] = useState('1');
  const [isSaving, setIsSaving] = useState(false);
  const [savedBillNumber, setSavedBillNumber] = useState<string | null>(null);

  const { data: patients, isLoading: patientsLoading } = usePatients();
  const { data: medicines, isLoading: medicinesLoading } = useMedicines();

  // Filter today's patients
  const today = new Date().toISOString().split('T')[0];
  const todayPatients = (patients || []).filter((p: any) => p.admission_date === today);

  // Filter patients based on search
  const filteredPatients = todayPatients.filter((p: any) => 
    p.full_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.patient_id.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const selectedPatient = todayPatients.find((p: any) => p.id === selectedPatientId);

  const handleAddItem = () => {
    if (!selectedMedicineId) {
      toast.error('Please select a medicine');
      return;
    }

    const qty = parseInt(quantity) || 1;
    if (qty <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }

    const medicine = medicines?.find((m: any) => m.id === selectedMedicineId);
    if (!medicine) return;

    // Check if medicine already in bill
    const existingIndex = billItems.findIndex(item => item.medicine_id === selectedMedicineId);
    
    if (existingIndex >= 0) {
      const updated = [...billItems];
      updated[existingIndex].quantity += qty;
      updated[existingIndex].total = updated[existingIndex].quantity * updated[existingIndex].price_per_unit;
      setBillItems(updated);
    } else {
      const newItem: BillItem = {
        id: crypto.randomUUID(),
        medicine_id: medicine.id,
        medicine_name: medicine.name,
        quantity: qty,
        price_per_unit: medicine.price_per_unit,
        total: qty * medicine.price_per_unit,
      };
      setBillItems([...billItems, newItem]);
    }

    setSelectedMedicineId('');
    setQuantity('1');
    setSavedBillNumber(null); // Reset saved state when items change
  };

  const handleRemoveItem = (id: string) => {
    setBillItems(billItems.filter(item => item.id !== id));
    setSavedBillNumber(null);
  };

  const handleUpdateQuantity = (id: string, newQty: number) => {
    if (newQty <= 0) return;
    setBillItems(billItems.map(item => 
      item.id === id 
        ? { ...item, quantity: newQty, total: newQty * item.price_per_unit }
        : item
    ));
    setSavedBillNumber(null);
  };

  const totalAmount = useMemo(() => 
    billItems.reduce((sum, item) => sum + item.total, 0), 
    [billItems]
  );

  const handleSaveBill = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }
    if (billItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    setIsSaving(true);
    try {
      // Generate bill number
      const { data: billNumberData, error: billNumberError } = await supabase
        .rpc('generate_bill_number');
      
      if (billNumberError) throw billNumberError;
      const billNumber = billNumberData;

      // Create bill
      const { data: billData, error: billError } = await supabase
        .from('bills')
        .insert({
          bill_number: billNumber,
          patient_id: selectedPatientId,
          total_amount: totalAmount,
        })
        .select()
        .single();

      if (billError) throw billError;

      // Create bill items
      const billItemsToInsert = billItems.map(item => ({
        bill_id: billData.id,
        medicine_id: item.medicine_id,
        medicine_name: item.medicine_name,
        quantity: item.quantity,
        price_per_unit: item.price_per_unit,
        total: item.total,
      }));

      const { error: itemsError } = await supabase
        .from('bill_items')
        .insert(billItemsToInsert);

      if (itemsError) throw itemsError;

      // Record in earnings
      const { error: earningsError } = await supabase
        .from('earnings')
        .insert({
          type: 'medicine',
          amount: totalAmount,
          description: `Medicine bill ${billNumber} for ${selectedPatient.full_name}`,
          patient_id: selectedPatientId,
        });

      if (earningsError) throw earningsError;

      setSavedBillNumber(billNumber);
      toast.success(`Bill ${billNumber} saved successfully!`);
    } catch (error: any) {
      toast.error('Failed to save bill: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrintBill = () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }
    if (billItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    const displayBillNumber = savedBillNumber || 'DRAFT';

    const billHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Bill - ${displayBillNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          @page { size: 80mm auto; margin: 0; }
          body { 
            font-family: Arial, sans-serif;
            width: 80mm;
            padding: 3mm;
            margin: 0 auto;
            font-size: 10px;
          }
          .letterhead {
            border: 2px solid #1a365d;
            border-radius: 4px;
            padding: 6px 8px;
            margin-bottom: 8px;
          }
          .main-title {
            background: #1a365d;
            color: white;
            text-align: center;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 9px;
            font-weight: bold;
            margin-bottom: 6px;
          }
          .header-content {
            display: flex;
            justify-content: space-between;
            font-size: 8px;
            line-height: 1.4;
          }
          .header-left { text-align: left; }
          .header-right { text-align: right; }
          .doctor-name { font-weight: bold; font-size: 9px; }
          .header-divider {
            border-top: 2px solid #1a365d;
            margin-top: 6px;
          }
          .bill-info {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
            font-size: 9px;
          }
          .patient-info { 
            margin: 6px 0; 
            font-size: 9px; 
            padding-bottom: 6px;
            border-bottom: 1px dashed #000; 
          }
          .patient-info div { margin: 2px 0; }
          .items-header { 
            display: flex; 
            font-size: 9px; 
            font-weight: bold; 
            border-bottom: 1px solid #000; 
            padding: 4px 0; 
            background: #f0f0f0;
          }
          .items-header span:nth-child(1) { flex: 2; }
          .items-header span:nth-child(2) { flex: 1; text-align: center; }
          .items-header span:nth-child(3) { flex: 1; text-align: right; }
          .items-header span:nth-child(4) { flex: 1; text-align: right; }
          .item { display: flex; font-size: 9px; padding: 3px 0; border-bottom: 1px dotted #ccc; }
          .item span:nth-child(1) { flex: 2; }
          .item span:nth-child(2) { flex: 1; text-align: center; }
          .item span:nth-child(3) { flex: 1; text-align: right; }
          .item span:nth-child(4) { flex: 1; text-align: right; }
          .total { 
            margin-top: 8px; 
            padding-top: 6px; 
            border-top: 2px solid #000; 
            font-size: 12px; 
            font-weight: bold; 
            display: flex; 
            justify-content: space-between; 
          }
          .footer { 
            margin-top: 10px; 
            text-align: center; 
            font-size: 8px; 
            color: #666; 
            border-top: 1px dashed #000; 
            padding-top: 6px; 
          }
        </style>
      </head>
      <body>
        <div class="letterhead">
          <div class="main-title">100 YEARS MEERA MOHIDEEN MEMORIAL SIDDHA FARM</div>
          <div class="header-content">
            <div class="header-left">
              <div class="doctor-name">M.H.UMAR B.Sc., CHM.,</div>
              <div>Herbal Medicine Advisor</div>
              <div>Reg. No. 02858</div>
              <div>Cell: 9585747555</div>
            </div>
            <div class="header-right">
              <div>R.S. Road,</div>
              <div>Near Annapoorna Theater</div>
              <div><strong>PATTUKKOTTAI</strong></div>
            </div>
          </div>
          <div class="header-divider"></div>
          <div class="bill-info">
            <span>Bill No: ${displayBillNumber}</span>
            <span>Date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
        <div class="patient-info">
          <div><strong>Patient:</strong> ${selectedPatient.full_name}</div>
          <div><strong>ID:</strong> ${selectedPatient.patient_id}</div>
        </div>
        <div class="items-header">
          <span>Item</span>
          <span>Qty</span>
          <span>Rate</span>
          <span>Amount</span>
        </div>
        ${billItems.map(item => `
          <div class="item">
            <span>${item.medicine_name}</span>
            <span>${item.quantity}</span>
            <span>₹${item.price_per_unit}</span>
            <span>₹${item.total}</span>
          </div>
        `).join('')}
        <div class="total">
          <span>TOTAL</span>
          <span>₹${totalAmount.toFixed(2)}</span>
        </div>
        <div class="footer">
          Thank you for your visit!<br/>
          Get well soon!
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `;

    const blob = new Blob([billHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, '_blank', 'width=350,height=600');
    
    if (printWindow) {
      printWindow.onafterprint = () => {
        printWindow.close();
        URL.revokeObjectURL(url);
      };
    }
  };

  const handleClearBill = () => {
    setBillItems([]);
    setSelectedPatientId('');
    setSavedBillNumber(null);
  };

  const isLoading = patientsLoading || medicinesLoading;

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader 
        title="Medicine Billing"
        description="Create and print medicine bills for patients"
      >
        <Button 
          variant="outline" 
          onClick={handleClearBill}
          disabled={billItems.length === 0 && !selectedPatientId}
        >
          Clear
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient Selection & Add Items */}
          <div className="lg:col-span-1 space-y-6">
            {/* Patient Selection */}
            <div className="card-medical p-5">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                Select Patient
              </h3>
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search patient..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={selectedPatientId} onValueChange={(v) => { setSelectedPatientId(v); setSavedBillNumber(null); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredPatients.map((patient: any) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.full_name} ({patient.patient_id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedPatient && (
                  <div className="p-3 bg-muted/50 rounded-lg text-sm">
                    <p className="font-medium">{selectedPatient.full_name}</p>
                    <p className="text-muted-foreground">{selectedPatient.patient_id}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Add Medicine */}
            <div className="card-medical p-5">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" />
                Add Medicine
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Medicine</Label>
                  <Select value={selectedMedicineId} onValueChange={setSelectedMedicineId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select medicine" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicines?.map((medicine: any) => (
                        <SelectItem key={medicine.id} value={medicine.id}>
                          {medicine.name} - {formatCurrency(medicine.price_per_unit)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full btn-medical gap-2"
                  onClick={handleAddItem}
                >
                  <Plus className="w-4 h-4" />
                  Add to Bill
                </Button>
              </div>
            </div>
          </div>

          {/* Bill Items */}
          <div className="lg:col-span-2">
            <div className="card-medical overflow-hidden">
              <div className="p-5 border-b">
                <h3 className="font-semibold">Bill Items</h3>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead className="w-24 text-center">Qty</TableHead>
                    <TableHead className="w-28 text-right">Rate</TableHead>
                    <TableHead className="w-28 text-right">Amount</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {billItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No items added yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    billItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.medicine_name}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value) || 1)}
                            className="w-20 text-center"
                          />
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(item.price_per_unit)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              
              {/* Total & Actions */}
              {billItems.length > 0 && (
                <div className="p-5 border-t bg-muted/30 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary">{formatCurrency(totalAmount)}</span>
                  </div>
                  
                  {savedBillNumber && (
                    <div className="p-3 bg-success/10 text-success rounded-lg text-sm text-center">
                      ✓ Bill saved: <strong>{savedBillNumber}</strong>
                    </div>
                  )}

                  <div className="flex gap-3">
                    {!savedBillNumber ? (
                      <Button
                        className="flex-1 btn-medical gap-2"
                        onClick={handleSaveBill}
                        disabled={isSaving || !selectedPatientId}
                      >
                        {isSaving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        Save Bill
                      </Button>
                    ) : (
                      <Button
                        className="flex-1 btn-medical gap-2"
                        onClick={handlePrintBill}
                      >
                        <Printer className="w-4 h-4" />
                        Print Bill
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
