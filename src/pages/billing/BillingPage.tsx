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

  // Filter today's patients
  const today = new Date().toISOString().split('T')[0];
  const todayPatients = (patients || []).filter((p: any) => p.admission_date === today);

  // Filter patients based on search
  const filteredPatients = todayPatients.filter((p: any) => 
    p.full_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.patient_id.toLowerCase().includes(patientSearch.toLowerCase())
  );

  // Filter medicines based on search
  const filteredMedicines = (medicines || []).filter((m: any) =>
    m.name.toLowerCase().includes(medicineSearch.toLowerCase())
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
    const existingItem = billItems.find(item => item.medicine_id === selectedMedicineId);
    const alreadyInBill = existingItem?.quantity || 0;
    const totalRequested = alreadyInBill + qty;

    // Check stock availability
    if (totalRequested > medicine.quantity) {
      toast.error(`Insufficient stock! Only ${medicine.quantity} available (${alreadyInBill} already in bill)`);
      return;
    }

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
    setMedicineSearch('');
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

      // Decrease inventory for each medicine
      for (const item of billItems) {
        const medicine = medicines?.find((m: any) => m.id === item.medicine_id);
        if (medicine) {
          const newQuantity = Math.max(0, medicine.quantity - item.quantity);
          await supabase
            .from('medicines')
            .update({ quantity: newQuantity })
            .eq('id', item.medicine_id);
        }
      }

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

  const handlePrintBill = async () => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }
    if (billItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    const displayBillNumber = savedBillNumber || 'DRAFT';

    // Convert logo to base64
    let logoBase64 = '';
    try {
      const response = await fetch('/images/logo.png');
      const blob = await response.blob();
      logoBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.error('Failed to load logo:', e);
    }

    const billHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Bill - ${displayBillNumber}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          @page { size: A4; margin: 15mm; }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
          body { 
            font-family: Arial, sans-serif;
            width: 100%;
            max-width: 210mm;
            padding: 0;
            margin: 0 auto;
            font-size: 12pt;
            line-height: 1.5;
          }
          .letterhead {
            border: 3px solid #1a365d;
            border-radius: 8px;
            padding: 15px 20px;
            margin-bottom: 20px;
          }
          .main-title {
            background: #1a365d;
            color: white;
            text-align: center;
            padding: 8px 20px;
            border-radius: 20px;
            font-size: 14pt;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .header-content {
            display: flex;
            justify-content: space-between;
            font-size: 11pt;
            line-height: 1.6;
          }
          .header-left { text-align: left; flex: 1; }
          .header-center { text-align: center; flex: 1; display: flex; justify-content: center; align-items: center; }
          .header-right { text-align: right; flex: 1; }
          .logo { width: 80px; height: 80px; object-fit: contain; }
          .doctor-name { font-weight: bold; font-size: 12pt; }
          .header-divider {
            border-top: 3px solid #1a365d;
            margin-top: 15px;
          }
          .bill-info {
            display: flex;
            justify-content: space-between;
            padding: 10px 0 0;
            font-size: 11pt;
          }
          .patient-info { 
            margin: 15px 0; 
            font-size: 11pt; 
            padding: 15px;
            background: #f8f9fa;
            border-radius: 6px;
          }
          .patient-info div { margin: 5px 0; }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          .items-table th {
            background: #1a365d;
            color: white;
            padding: 12px 15px;
            text-align: left;
            font-size: 11pt;
          }
          .items-table th:nth-child(2),
          .items-table th:nth-child(3),
          .items-table th:nth-child(4) {
            text-align: right;
          }
          .items-table td {
            padding: 10px 15px;
            border-bottom: 1px solid #ddd;
            font-size: 11pt;
          }
          .items-table td:nth-child(2),
          .items-table td:nth-child(3),
          .items-table td:nth-child(4) {
            text-align: right;
          }
          .items-table tr:nth-child(even) {
            background: #f8f9fa;
          }
          .total-section { 
            margin-top: 20px; 
            padding: 15px 20px; 
            background: #1a365d;
            color: white;
            border-radius: 6px;
            font-size: 14pt; 
            font-weight: bold; 
            display: flex; 
            justify-content: space-between; 
          }
          .footer { 
            margin-top: 40px; 
            text-align: center; 
            font-size: 10pt; 
            color: #666; 
            border-top: 2px dashed #ccc; 
            padding-top: 15px; 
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
            <div class="header-center">
              ${logoBase64 ? `<img src="${logoBase64}" alt="Logo" class="logo" />` : ''}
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
        <table class="items-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th style="text-align:left;">Medicine Name</th>
              <th>Quantity</th>
              <th>Rate (₹)</th>
              <th>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${billItems.map((item, index) => `
              <tr>
                <td style="text-align:center;">${index + 1}</td>
                <td>${item.medicine_name}</td>
                <td>${item.quantity}</td>
                <td>${item.price_per_unit.toFixed(2)}</td>
                <td>${item.total.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total-section">
          <span>TOTAL AMOUNT</span>
          <span>₹ ${totalAmount.toFixed(2)}</span>
        </div>
        <div class="footer">
          Thank you for visiting! Get well soon!<br/>
          <small>This is a computer generated bill.</small>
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
                  <Label>Search Medicine</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Type to search medicine..."
                      value={medicineSearch}
                      onChange={(e) => {
                        setMedicineSearch(e.target.value);
                        setSelectedMedicineId('');
                      }}
                      className="pl-9"
                    />
                  </div>
                </div>
                
                {/* Medicine Search Results */}
                {medicineSearch && (
                  <div className="max-h-48 overflow-y-auto border rounded-lg divide-y">
                    {filteredMedicines.length === 0 ? (
                      <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                        No medicines found
                      </div>
                    ) : (
                      filteredMedicines.slice(0, 10).map((medicine: any) => (
                        <button
                          key={medicine.id}
                          type="button"
                          disabled={medicine.quantity === 0}
                          onClick={() => {
                            setSelectedMedicineId(medicine.id);
                            setMedicineSearch(medicine.name);
                          }}
                          className={`w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors flex items-center justify-between ${
                            selectedMedicineId === medicine.id ? 'bg-primary/10' : ''
                          } ${medicine.quantity === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div>
                            <p className="font-medium text-sm">{medicine.name}</p>
                            <p className="text-xs text-muted-foreground">{formatCurrency(medicine.price_per_unit)}</p>
                          </div>
                          <span className={`text-xs font-medium ${medicine.quantity === 0 ? 'text-destructive' : medicine.quantity <= (medicine.low_stock_threshold || 10) ? 'text-warning' : 'text-muted-foreground'}`}>
                            {medicine.quantity} in stock
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {selectedMedicineId && (
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <p className="text-sm text-muted-foreground">Selected:</p>
                    <p className="font-medium text-primary">
                      {medicines?.find((m: any) => m.id === selectedMedicineId)?.name}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && selectedMedicineId) {
                        e.preventDefault();
                        handleAddItem();
                      }
                    }}
                  />
                </div>
                <Button 
                  className="w-full btn-medical gap-2"
                  onClick={handleAddItem}
                  disabled={!selectedMedicineId}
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
