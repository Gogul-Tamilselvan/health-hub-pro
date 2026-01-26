import { useState } from 'react';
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
  Package
} from 'lucide-react';
import { mockMedicines } from '@/data/mockData';
import { cn } from '@/lib/utils';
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

export default function MedicinesList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const categories = [...new Set(mockMedicines.map(m => m.category))];

  const filteredMedicines = mockMedicines.filter(medicine => {
    const matchesSearch = medicine.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || medicine.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = mockMedicines.filter(m => m.quantity <= m.lowStockThreshold).length;

  const handlePrint = () => {
    window.print();
  };

  return (
    <MainLayout requiredRoles={['admin']}>
      <PageHeader 
        title="Medicine Inventory"
        description="Manage hospital medicine stock and supplies"
      >
        <Button variant="outline" onClick={handlePrint} className="gap-2 no-print">
          <Printer className="w-4 h-4" />
          Print
        </Button>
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
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="medicineName">Medicine Name</Label>
                <Input id="medicineName" placeholder="Enter medicine name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" placeholder="0" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Unit ($)</Label>
                  <Input id="price" type="number" step="0.01" placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input id="expiry" type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="threshold">Low Stock Threshold</Label>
                <Input id="threshold" type="number" placeholder="50" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-medical">
                  Add Medicine
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 no-print">
        <div className="card-medical p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Pill className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold">{mockMedicines.length}</p>
            <p className="text-sm text-muted-foreground">Total Medicines</p>
          </div>
        </div>
        <div className="card-medical p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
            <Package className="w-5 h-5 text-success" />
          </div>
          <div>
            <p className="text-2xl font-bold">{categories.length}</p>
            <p className="text-sm text-muted-foreground">Categories</p>
          </div>
        </div>
        <div className="card-medical p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-warning" />
          </div>
          <div>
            <p className="text-2xl font-bold">{lowStockCount}</p>
            <p className="text-sm text-muted-foreground">Low Stock</p>
          </div>
        </div>
        <div className="card-medical p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
            <Pill className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold">
              ${mockMedicines.reduce((sum, m) => sum + (m.quantity * m.pricePerUnit), 0).toFixed(0)}
            </p>
            <p className="text-sm text-muted-foreground">Total Value</p>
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
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Medicines Table */}
      <div className="card-medical overflow-hidden">
        <div className="overflow-x-auto">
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
                <th className="no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((medicine) => {
                const isLowStock = medicine.quantity <= medicine.lowStockThreshold;
                const isExpiringSoon = new Date(medicine.expiryDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
                
                return (
                  <tr key={medicine.id} className={cn(isLowStock && "bg-warning/5")}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          isLowStock ? "bg-warning/10" : "bg-primary/10"
                        )}>
                          <Pill className={cn(
                            "w-4 h-4",
                            isLowStock ? "text-warning" : "text-primary"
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
                      isLowStock && "text-warning"
                    )}>
                      {medicine.quantity}
                      {isLowStock && (
                        <AlertTriangle className="inline w-4 h-4 ml-1" />
                      )}
                    </td>
                    <td>${medicine.pricePerUnit.toFixed(2)}</td>
                    <td className="font-medium">
                      ${(medicine.quantity * medicine.pricePerUnit).toFixed(2)}
                    </td>
                    <td className={cn(isExpiringSoon && "text-destructive")}>
                      {new Date(medicine.expiryDate).toLocaleDateString()}
                    </td>
                    <td>
                      {isLowStock ? (
                        <span className="badge-status bg-warning/10 text-warning">
                          Low Stock
                        </span>
                      ) : (
                        <span className="badge-status bg-success/10 text-success">
                          In Stock
                        </span>
                      )}
                    </td>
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
                          <DropdownMenuItem className="gap-2">
                            <Package className="w-4 h-4" />
                            Update Stock
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive">
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
}
