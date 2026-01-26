import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Plus, Minus } from 'lucide-react';
import { Medicine } from '@/types/database';
import { useUpdateMedicine } from '@/hooks/useMedicines';
import { toast } from 'sonner';

interface UpdateStockDialogProps {
  medicine: Medicine | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpdateStockDialog({ medicine, open, onOpenChange }: UpdateStockDialogProps) {
  const [operation, setOperation] = useState<'add' | 'subtract' | 'set'>('add');
  const [quantity, setQuantity] = useState('');
  const updateMedicine = useUpdateMedicine();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine) return;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    let newQuantity: number;
    switch (operation) {
      case 'add':
        newQuantity = medicine.quantity + qty;
        break;
      case 'subtract':
        newQuantity = Math.max(0, medicine.quantity - qty);
        break;
      case 'set':
        newQuantity = qty;
        break;
    }

    try {
      await updateMedicine.mutateAsync({
        id: medicine.id,
        quantity: newQuantity,
      });
      toast.success(`Stock updated! New quantity: ${newQuantity}`);
      onOpenChange(false);
      setQuantity('');
      setOperation('add');
    } catch (error: any) {
      toast.error('Failed to update stock: ' + error.message);
    }
  };

  const previewNewQuantity = () => {
    if (!medicine || !quantity) return null;
    const qty = parseInt(quantity);
    if (isNaN(qty)) return null;

    switch (operation) {
      case 'add':
        return medicine.quantity + qty;
      case 'subtract':
        return Math.max(0, medicine.quantity - qty);
      case 'set':
        return qty;
    }
  };

  const preview = previewNewQuantity();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Stock</DialogTitle>
          <DialogDescription>
            {medicine ? `Update stock for ${medicine.name}` : 'Select a medicine'}
          </DialogDescription>
        </DialogHeader>
        
        {medicine && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Current Stock Info */}
            <div className="p-4 rounded-lg bg-muted">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Current Stock</span>
                <span className="text-2xl font-bold">{medicine.quantity}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Low stock threshold: {medicine.low_stock_threshold}
              </p>
            </div>

            {/* Operation Selection */}
            <div className="space-y-2">
              <Label>Operation</Label>
              <Select value={operation} onValueChange={(v) => setOperation(v as 'add' | 'subtract' | 'set')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">
                    <span className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-success" />
                      Add to Stock
                    </span>
                  </SelectItem>
                  <SelectItem value="subtract">
                    <span className="flex items-center gap-2">
                      <Minus className="w-4 h-4 text-destructive" />
                      Remove from Stock
                    </span>
                  </SelectItem>
                  <SelectItem value="set">Set Exact Quantity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quantity Input */}
            <div className="space-y-2">
              <Label htmlFor="updateQty">
                {operation === 'set' ? 'New Quantity' : 'Quantity'}
              </Label>
              <Input
                id="updateQty"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                required
              />
            </div>

            {/* Preview */}
            {preview !== null && (
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">New Stock Level</span>
                  <span className="text-2xl font-bold text-primary">{preview}</span>
                </div>
                {preview <= medicine.low_stock_threshold && (
                  <p className="text-xs text-warning mt-1">
                    ⚠ This will be below the low stock threshold
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="btn-medical" disabled={updateMedicine.isPending}>
                {updateMedicine.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Update Stock
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
