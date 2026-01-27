import { forwardRef } from 'react';
import { Medicine } from '@/types/database';

interface InventoryPrintViewProps {
  medicines: Medicine[];
  totalValue: number;
  lowStockCount: number;
}

export const InventoryPrintView = forwardRef<HTMLDivElement, InventoryPrintViewProps>(
  ({ medicines, totalValue, lowStockCount }, ref) => {
    return (
      <div 
        ref={ref}
        className="inventory-print-view hidden print:block bg-white text-black p-8 min-h-[297mm] w-[210mm] mx-auto"
      >
        {/* Header */}
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-bold uppercase tracking-wide">Medicine Inventory Report</h1>
          <p className="text-sm mt-1">Hospital Management System</p>
          <p className="text-xs mt-2 text-gray-600">
            Generated on: {new Date().toLocaleString('en-IN', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
          <div className="p-3 border border-gray-300 rounded text-center">
            <p className="text-2xl font-bold">{medicines.length}</p>
            <p className="text-gray-600">Total Items</p>
          </div>
          <div className="p-3 border border-gray-300 rounded text-center">
            <p className="text-2xl font-bold text-orange-600">{lowStockCount}</p>
            <p className="text-gray-600">Low Stock</p>
          </div>
          <div className="p-3 border border-gray-300 rounded text-center">
            <p className="text-2xl font-bold">₹{totalValue.toLocaleString('en-IN')}</p>
            <p className="text-gray-600">Total Value</p>
          </div>
        </div>

        {/* Inventory Table */}
        <table className="w-full border-collapse text-sm mb-8">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="text-left py-2 font-semibold">#</th>
              <th className="text-left py-2 font-semibold">Medicine Name</th>
              <th className="text-left py-2 font-semibold">Category</th>
              <th className="text-right py-2 font-semibold">Qty</th>
              <th className="text-right py-2 font-semibold">Price/Unit</th>
              <th className="text-right py-2 font-semibold">Value</th>
              <th className="text-left py-2 font-semibold">Expiry</th>
              <th className="text-left py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map((medicine, index) => {
              const isLowStock = medicine.quantity <= medicine.low_stock_threshold;
              const value = medicine.quantity * Number(medicine.price_per_unit);
              
              return (
                <tr key={medicine.id} className="border-b border-gray-300">
                  <td className="py-2">{index + 1}</td>
                  <td className="py-2 font-medium">{medicine.name}</td>
                  <td className="py-2">{medicine.category}</td>
                  <td className="py-2 text-right">{medicine.quantity}</td>
                  <td className="py-2 text-right">₹{Number(medicine.price_per_unit).toLocaleString('en-IN')}</td>
                  <td className="py-2 text-right font-medium">₹{value.toLocaleString('en-IN')}</td>
                  <td className="py-2">{new Date(medicine.expiry_date).toLocaleDateString()}</td>
                  <td className="py-2">
                    <span className={isLowStock ? 'text-orange-600 font-medium' : ''}>
                      {isLowStock ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-black font-bold">
              <td colSpan={5} className="py-3 text-right">Total Inventory Value:</td>
              <td className="py-3 text-right">₹{totalValue.toLocaleString('en-IN')}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>

        {/* Low Stock Section */}
        {lowStockCount > 0 && (
          <div className="mt-6 p-4 border border-dashed border-orange-400 rounded">
            <p className="font-semibold mb-2 text-orange-600">⚠ Low Stock Items Requiring Attention:</p>
            <ul className="list-disc list-inside text-sm space-y-1">
              {medicines
                .filter(m => m.quantity <= m.low_stock_threshold)
                .map(m => (
                  <li key={m.id}>
                    <span className="font-medium">{m.name}</span> - 
                    Current: {m.quantity} (Threshold: {m.low_stock_threshold})
                  </li>
                ))
              }
            </ul>
          </div>
        )}

        {/* Footer */}
        <div className="absolute bottom-8 left-8 right-8">
          <div className="flex justify-between items-end pt-4 border-t border-gray-300 text-xs text-gray-500">
            <div>
              <p>Medicine Inventory Report</p>
              <p>Page 1 of 1</p>
            </div>
            <div className="text-center">
              <div className="w-32 border-b border-black mb-2 h-8"></div>
              <p>Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

InventoryPrintView.displayName = 'InventoryPrintView';
