import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search, 
  Loader2,
  Eye,
  Receipt,
  ArrowLeft,
  Download,
  Printer,
  Calendar,
  X
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatCurrency } from '@/lib/currency';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

// Generate bill HTML for printing/downloading
const generateBillHTML = async (bill: any, items: any[]) => {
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

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Bill - ${bill.bill_number}</title>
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
        .bill-info {
          display: flex;
          justify-content: space-between;
          padding: 15px 0 0;
          font-size: 11pt;
          margin-top: 15px;
          border-top: 1px solid #ddd;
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
        .items-table th:nth-child(3),
        .items-table th:nth-child(4),
        .items-table th:nth-child(5) {
          text-align: right;
        }
        .items-table td {
          padding: 10px 15px;
          border-bottom: 1px solid #ddd;
          font-size: 11pt;
        }
        .items-table td:nth-child(3),
        .items-table td:nth-child(4),
        .items-table td:nth-child(5) {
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
        <div class="bill-info">
          <span>Bill No: ${bill.bill_number}</span>
          <span>Date: ${new Date(bill.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>
      <div class="patient-info">
        <div><strong>Patient:</strong> ${bill.patients?.full_name || 'N/A'}</div>
        <div><strong>ID:</strong> ${bill.patients?.patient_id || 'N/A'}</div>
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
          ${items.map((item, index) => `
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
        <span>₹ ${Number(bill.total_amount).toFixed(2)}</span>
      </div>
      <div class="footer">
        Thank you for visiting! Get well soon!<br/>
        <small>This is a computer generated bill.</small>
      </div>
    </body>
    </html>
  `;
};

export default function BillsHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [downloadingBillId, setDownloadingBillId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: bills, isLoading } = useQuery({
    queryKey: ['bills'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bills')
        .select(`
          *,
          patients (
            full_name,
            patient_id,
            phone
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const { data: billItems } = useQuery({
    queryKey: ['bill_items', selectedBill?.id],
    queryFn: async () => {
      if (!selectedBill) return [];
      const { data, error } = await supabase
        .from('bill_items')
        .select('*')
        .eq('bill_id', selectedBill.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!selectedBill,
  });

  const filteredBills = (bills || []).filter((bill: any) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = (
      bill.bill_number.toLowerCase().includes(searchLower) ||
      bill.patients?.full_name?.toLowerCase().includes(searchLower) ||
      bill.patients?.patient_id?.toLowerCase().includes(searchLower)
    );

    // Date range filter
    const billDate = new Date(bill.created_at);
    const billDateStr = billDate.toISOString().split('T')[0];
    
    const matchesStartDate = !startDate || billDateStr >= startDate;
    const matchesEndDate = !endDate || billDateStr <= endDate;

    return matchesSearch && matchesStartDate && matchesEndDate;
  });

  const clearDateFilters = () => {
    setStartDate('');
    setEndDate('');
  };

  const handleDownloadBill = async (bill: any) => {
    setDownloadingBillId(bill.id);
    try {
      // Fetch bill items
      const { data: items, error } = await supabase
        .from('bill_items')
        .select('*')
        .eq('bill_id', bill.id);
      
      if (error) throw error;

      const billHTML = await generateBillHTML(bill, items || []);
      
      // Create blob and download
      const blob = new Blob([billHTML], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${bill.bill_number}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success(`Bill ${bill.bill_number} downloaded`);
    } catch (error: any) {
      toast.error('Failed to download bill');
    } finally {
      setDownloadingBillId(null);
    }
  };

  const handlePrintBill = async () => {
    if (!selectedBill || !billItems) return;
    
    const billHTML = await generateBillHTML(selectedBill, billItems);
    const blob = new Blob([billHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
      printWindow.onafterprint = () => {
        printWindow.close();
        URL.revokeObjectURL(url);
      };
    }
  };

  return (
    <MainLayout requiredRoles={['admin', 'receptionist']}>
      <PageHeader 
        title="Bills History"
        description="View all medicine bills"
      >
        <Link to="/billing">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            New Bill
          </Button>
        </Link>
      </PageHeader>

      {/* Filters */}
      <div className="card-medical p-4 mb-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by bill number or patient name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 max-w-md"
          />
        </div>

        {/* Date Range Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>Date Range:</span>
          </div>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label htmlFor="startDate" className="text-xs">From</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate" className="text-xs">To</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-40"
              />
            </div>
            {(startDate || endDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearDateFilters}
                className="gap-1 text-muted-foreground"
              >
                <X className="w-4 h-4" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Bills Table */}
      <div className="card-medical overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill Number</TableHead>
                  <TableHead className="hidden sm:table-cell">Patient</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-28">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No bills found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBills.map((bill: any) => (
                    <TableRow key={bill.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Receipt className="w-4 h-4 text-primary flex-shrink-0" />
                          <div>
                            <span className="block">{bill.bill_number}</span>
                            <span className="block sm:hidden text-xs text-muted-foreground">
                              {bill.patients?.full_name || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div>
                          <p className="font-medium">{bill.patients?.full_name || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground">{bill.patients?.patient_id}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden md:table-cell">
                        {new Date(bill.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(bill.total_amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedBill(bill)}
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownloadBill(bill)}
                            disabled={downloadingBillId === bill.id}
                            title="Download bill"
                          >
                            {downloadingBillId === bill.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-4 text-sm text-muted-foreground">
        Total: {filteredBills.length} bills | 
        Total Amount: {formatCurrency(filteredBills.reduce((sum: number, b: any) => sum + Number(b.total_amount), 0))}
      </div>

      {/* Bill Details Dialog */}
      <Dialog open={!!selectedBill} onOpenChange={() => setSelectedBill(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              {selectedBill?.bill_number}
            </DialogTitle>
          </DialogHeader>
          
          {selectedBill && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="font-medium">{selectedBill.patients?.full_name}</p>
                <p className="text-sm text-muted-foreground">{selectedBill.patients?.patient_id}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(selectedBill.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead className="text-center">Qty</TableHead>
                      <TableHead className="text-right">Rate</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billItems?.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.medicine_name}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.price_per_unit)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.total)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-between items-center p-4 bg-primary/10 rounded-lg">
                <span className="font-semibold">Total Amount</span>
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(selectedBill.total_amount)}
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <Button onClick={handlePrintBill} className="flex-1 gap-2">
                  <Printer className="w-4 h-4" />
                  Print
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleDownloadBill(selectedBill)} 
                  className="flex-1 gap-2"
                  disabled={downloadingBillId === selectedBill.id}
                >
                  {downloadingBillId === selectedBill.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Download
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
