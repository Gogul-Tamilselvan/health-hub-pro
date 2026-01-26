import { useState, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Plus, 
  Printer, 
  MoreVertical,
  Edit,
  Trash2,
  AlertTriangle,
  Pill,
  Package,
  Loader2,
  Upload,
  Copy,
  Check
} from 'lucide-react';
import { useMedicines, useCreateMedicine, useDeleteMedicine, useMedicineCategories } from '@/hooks/useMedicines';
import { cn } from '@/lib/utils';
import { Medicine } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { UpdateStockDialog } from '@/components/inventory/UpdateStockDialog';
import { InventoryPrintView } from '@/components/inventory/InventoryPrintView';

const SAMPLE_JSON = `[
  {
    "name": "Paracetamol 500mg",
    "category": "Analgesics",
    "quantity": 500,
    "price_per_unit": 2.5,
    "expiry_date": "2026-12-31",
    "low_stock_threshold": 100
  },
  {
    "name": "Amoxicillin 250mg",
    "category": "Antibiotics",
    "quantity": 200,
    "price_per_unit": 8.0,
    "expiry_date": "2025-06-30",
    "low_stock_threshold": 50
  }
]`;

export default function MedicinesList() {
  const { user } = useAuth();
  const isReceptionist = user?.role === 'receptionist';
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState(false);
  const [stockDialogMedicine, setStockDialogMedicine] = useState<Medicine | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    category: '',
    quantity: '',
    price_per_unit: '',
    expiry_date: '',
    low_stock_threshold: '50',
  });

  const { data: medicines, isLoading } = useMedicines();
  const { data: categories } = useMedicineCategories();
  const createMedicine = useCreateMedicine();
  const deleteMedicine = useDeleteMedicine();

  const filteredMedicines = (medicines || [])
    .filter(medicine => {
      const matchesSearch = medicine.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || medicine.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // Low stock items first
      const aIsLowStock = a.quantity <= a.low_stock_threshold;
      const bIsLowStock = b.quantity <= b.low_stock_threshold;
      if (aIsLowStock && !bIsLowStock) return -1;
      if (!aIsLowStock && bIsLowStock) return 1;
      // Then sort by name
      return a.name.localeCompare(b.name);
    });

  const lowStockCount = (medicines || []).filter(m => m.quantity <= m.low_stock_threshold).length;

  const handlePrint = () => {
    window.print();
  };

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createMedicine.mutateAsync({
        name: newMedicine.name,
        category: newMedicine.category,
        quantity: parseInt(newMedicine.quantity),
        price_per_unit: parseFloat(newMedicine.price_per_unit),
        expiry_date: newMedicine.expiry_date,
        low_stock_threshold: parseInt(newMedicine.low_stock_threshold),
      });
      
      toast.success('Medicine added successfully!');
      setShowAddDialog(false);
      setNewMedicine({
        name: '',
        category: '',
        quantity: '',
        price_per_unit: '',
        expiry_date: '',
        low_stock_threshold: '50',
      });
    } catch (error: any) {
      toast.error('Failed to add medicine: ' + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this medicine?')) {
      try {
        await deleteMedicine.mutateAsync(id);
        toast.success('Medicine deleted successfully!');
      } catch (error: any) {
        toast.error('Failed to delete: ' + error.message);
      }
    }
  };

  const handleCopyFormat = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_JSON);
      setCopiedFormat(true);
      toast.success('JSON format copied to clipboard!');
      setTimeout(() => setCopiedFormat(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleImportMedicines = async () => {
    if (!importJson.trim()) {
      toast.error('Please paste JSON data');
      return;
    }

    try {
      const medicines = JSON.parse(importJson);
      
      if (!Array.isArray(medicines)) {
        toast.error('JSON must be an array of medicines');
        return;
      }

      // Validate each medicine
      for (const med of medicines) {
        if (!med.name || !med.category || !med.quantity || !med.price_per_unit || !med.expiry_date) {
          toast.error('Each medicine must have: name, category, quantity, price_per_unit, expiry_date');
          return;
        }
      }

      setIsImporting(true);
      let successCount = 0;
      let errorCount = 0;

      for (const med of medicines) {
        try {
          await createMedicine.mutateAsync({
            name: med.name,
            category: med.category,
            quantity: parseInt(med.quantity),
            price_per_unit: parseFloat(med.price_per_unit),
            expiry_date: med.expiry_date,
            low_stock_threshold: parseInt(med.low_stock_threshold || '50'),
          });
          successCount++;
        } catch (error) {
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast.success(`Successfully imported ${successCount} medicine(s)${errorCount > 0 ? `, ${errorCount} failed` : ''}`);
      }
      if (errorCount > 0 && successCount === 0) {
        toast.error(`Failed to import medicines`);
      }

      setShowImportDialog(false);
      setImportJson('');
    } catch (error: any) {
      toast.error('Invalid JSON format: ' + error.message);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <MainLayout requiredRoles={['doctor', 'receptionist']}>
      <PageHeader 
        title="Medicine Inventory"
        description={isReceptionist ? "Manage hospital medicine stock and supplies" : "View hospital medicine inventory"}
      >
        <Button variant="outline" onClick={handlePrint} className="gap-2 no-print">
          <Printer className="w-4 h-4" />
          Print
        </Button>
        {isReceptionist && (
          <>
            <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Upload className="w-4 h-4" />
                  Import JSON
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Import Medicines (JSON)</DialogTitle>
                  <DialogDescription>
                    Paste JSON array to bulk import medicines
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Sample Format Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">JSON Format (Copy this template)</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyFormat}
                        className="gap-2 h-8"
                      >
                        {copiedFormat ? (
                          <>
                            <Check className="w-3 h-3 text-success" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copy Format
                          </>
                        )}
                      </Button>
                    </div>
                    <pre className="p-3 bg-muted rounded-lg text-xs overflow-x-auto max-h-40">
                      {SAMPLE_JSON}
                    </pre>
                  </div>

                  {/* Import Input */}
                  <div className="space-y-2">
                    <Label htmlFor="importJson">Paste your JSON data</Label>
                    <Textarea
                      id="importJson"
                      value={importJson}
                      onChange={(e) => setImportJson(e.target.value)}
                      placeholder="Paste your JSON array here..."
                      className="min-h-[150px] font-mono text-sm"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setShowImportDialog(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleImportMedicines} 
                      className="btn-medical" 
                      disabled={isImporting || !importJson.trim()}
                    >
                      {isImporting ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Upload className="w-4 h-4 mr-2" />
                      )}
                      Import Medicines
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2 btn-medical">
                  <Plus className="w-4 h-4" />
                  Add Medicine
                </Button>
              </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Medicine</DialogTitle>
              <DialogDescription>
                Add a new medicine to the inventory
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddMedicine} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="medicineName">Medicine Name *</Label>
                <Input 
                  id="medicineName" 
                  value={newMedicine.name}
                  onChange={(e) => setNewMedicine(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter medicine name" 
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Input 
                    id="category" 
                    value={newMedicine.category}
                    onChange={(e) => setNewMedicine(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="e.g., Antibiotics" 
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input 
                    id="quantity" 
                    type="number" 
                    value={newMedicine.quantity}
                    onChange={(e) => setNewMedicine(prev => ({ ...prev, quantity: e.target.value }))}
                    placeholder="0" 
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Unit (₹) *</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    step="0.01" 
                    value={newMedicine.price_per_unit}
                    onChange={(e) => setNewMedicine(prev => ({ ...prev, price_per_unit: e.target.value }))}
                    placeholder="0.00" 
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date *</Label>
                  <Input 
                    id="expiry" 
                    type="date" 
                    value={newMedicine.expiry_date}
                    onChange={(e) => setNewMedicine(prev => ({ ...prev, expiry_date: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="threshold">Low Stock Threshold</Label>
                <Input 
                  id="threshold" 
                  type="number" 
                  value={newMedicine.low_stock_threshold}
                  onChange={(e) => setNewMedicine(prev => ({ ...prev, low_stock_threshold: e.target.value }))}
                  placeholder="50" 
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-medical" disabled={createMedicine.isPending}>
                  {createMedicine.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Add Medicine
                </Button>
              </div>
            </form>
          </DialogContent>
          </Dialog>
          </>
        )}
      </PageHeader>

      {/* Alert Banner */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 mb-6 rounded-lg bg-warning/10 border border-warning/20 text-warning no-print">
          <AlertTriangle className="w-5 h-5" />
          <p className="font-medium">
            {lowStockCount} medicine{lowStockCount > 1 ? 's' : ''} running low on stock
          </p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6 no-print">
        <div className="card-medical p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold truncate">{medicines?.length || 0}</p>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Medicines</p>
          </div>
        </div>
        <div className="card-medical p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-success/10 flex items-center justify-center">
            <Package className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold">{categories?.length || 0}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Categories</p>
          </div>
        </div>
        <div className="card-medical p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-warning/10 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold">{lowStockCount}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Low Stock</p>
          </div>
        </div>
        <div className="card-medical p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-muted flex items-center justify-center">
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl font-bold truncate">
              ₹{(medicines || []).reduce((sum, m) => sum + (m.quantity * Number(m.price_per_unit)), 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground">Total Value</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card-medical p-4 mb-6 no-print">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Medicines Table */}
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
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Price/Unit</th>
                  <th>Total Value</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  {isReceptionist && <th className="no-print">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-muted-foreground">
                      No medicines found
                    </td>
                  </tr>
                ) : (
                  filteredMedicines.map((medicine) => {
                    const isOutOfStock = medicine.quantity === 0;
                    const isLowStock = medicine.quantity <= medicine.low_stock_threshold;
                    const isExpiringSoon = new Date(medicine.expiry_date) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
                    
                    return (
                      <tr key={medicine.id} className={cn(
                        isOutOfStock ? "bg-destructive/5" : isLowStock && "bg-warning/5"
                      )}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center",
                              isOutOfStock ? "bg-destructive/10" : isLowStock ? "bg-warning/10" : "bg-primary/10"
                            )}>
                              <Pill className={cn(
                                "w-4 h-4",
                                isOutOfStock ? "text-destructive" : isLowStock ? "text-warning" : "text-primary"
                              )} />
                            </div>
                            <span className="font-medium">{medicine.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="px-2 py-1 rounded-md bg-muted text-muted-foreground text-xs">
                            {medicine.category}
                          </span>
                        </td>
                        <td className={cn(
                          "font-medium",
                          isOutOfStock ? "text-destructive" : isLowStock && "text-warning"
                        )}>
                          {medicine.quantity}
                          {(isOutOfStock || isLowStock) && (
                            <AlertTriangle className="inline w-4 h-4 ml-1" />
                          )}
                        </td>
                        <td>₹{Number(medicine.price_per_unit).toLocaleString('en-IN')}</td>
                        <td className="font-medium">
                          ₹{(medicine.quantity * Number(medicine.price_per_unit)).toLocaleString('en-IN')}
                        </td>
                        <td className={cn(isExpiringSoon && "text-destructive")}>
                          {new Date(medicine.expiry_date).toLocaleDateString()}
                        </td>
                        <td>
                          {isOutOfStock ? (
                            <span className="badge-status bg-destructive/10 text-destructive">
                              Out of Stock
                            </span>
                          ) : isLowStock ? (
                            <span className="badge-status bg-warning/10 text-warning">
                              Low Stock
                            </span>
                          ) : (
                            <span className="badge-status bg-success/10 text-success">
                              In Stock
                            </span>
                          )}
                        </td>
                        {isReceptionist && (
                          <td className="no-print">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="gap-2">
                                  <Edit className="w-4 h-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="gap-2"
                                  onClick={() => setStockDialogMedicine(medicine)}
                                >
                                  <Package className="w-4 h-4" />
                                  Update Stock
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="gap-2 text-destructive"
                                  onClick={() => handleDelete(medicine.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Update Stock Dialog */}
      <UpdateStockDialog
        medicine={stockDialogMedicine}
        open={!!stockDialogMedicine}
        onOpenChange={(open) => !open && setStockDialogMedicine(null)}
      />

      {/* Print View */}
      <InventoryPrintView
        ref={printRef}
        medicines={filteredMedicines}
        totalValue={(medicines || []).reduce((sum, m) => sum + (m.quantity * Number(m.price_per_unit)), 0)}
        lowStockCount={lowStockCount}
      />
    </MainLayout>
  );
}
