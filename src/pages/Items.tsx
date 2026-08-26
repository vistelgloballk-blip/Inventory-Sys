import React, { useState } from 'react';
import { useStore } from '../store';
import { Search, Filter, Package } from 'lucide-react';

export function Items() {
  const { items, stocks, warehouses } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Item Master & Stock</h1>
          <p className="text-sm text-slate-500">Manage SKUs and view network-wide stock levels.</p>
        </div>
        <button className="bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors">
          Add New SKU
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by SKU or Name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-900"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">SKU / Item Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Tracking</th>
                <th className="px-6 py-4">Total Stock</th>
                <th className="px-6 py-4">Main Locations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => {
                const itemStocks = stocks.filter(s => s.itemId === item.id);
                const totalStock = itemStocks.reduce((acc, curr) => acc + curr.quantity, 0);
                
                // Get unique warehouse IDs where stock > 0
                const locationIds = Array.from(new Set(itemStocks.filter(s => s.quantity > 0).map(s => s.warehouseId)));
                
                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.category}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        {item.trackingType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className={`font-medium ${totalStock < item.minStock ? 'text-amber-600' : 'text-slate-900'}`}>
                          {totalStock.toLocaleString()} Units
                        </span>
                        {totalStock < item.minStock && (
                          <span className="text-[10px] text-amber-600 font-medium uppercase tracking-wider">Low Stock</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex flex-wrap gap-1">
                        {locationIds.slice(0, 2).map(locId => {
                          const wh = warehouses.find(w => w.id === locId);
                          return wh ? (
                            <span key={locId} className="inline-block px-2 py-1 rounded bg-slate-100 text-xs truncate max-w-[120px]">
                              {wh.name}
                            </span>
                          ) : null;
                        })}
                        {locationIds.length > 2 && (
                          <span className="inline-block px-2 py-1 rounded bg-slate-100 text-xs">
                            +{locationIds.length - 2} more
                          </span>
                        )}
                        {locationIds.length === 0 && <span className="text-slate-400 text-xs">None</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredItems.length === 0 && (
            <div className="p-12 text-center text-slate-500">
              No items found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
