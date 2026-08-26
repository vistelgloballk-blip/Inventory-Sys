import React from 'react';
import { useStore } from '../store';
import { Building, MapPin } from 'lucide-react';

export function Warehouses() {
  const { warehouses, stocks } = useStore();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Locations</h1>
          <p className="text-sm text-slate-500">Manage warehouses, regional hubs, and client sites.</p>
        </div>
        <button className="bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors">
          Add Location
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Location Name</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Region/Address</th>
              <th className="px-6 py-4">Total Stock Units</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {warehouses.map((warehouse) => {
              const whStock = stocks.filter(s => s.warehouseId === warehouse.id).reduce((acc, curr) => acc + curr.quantity, 0);
              
              return (
                <tr key={warehouse.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500">
                        <Building className="w-4 h-4" />
                      </div>
                      <span className="font-medium text-slate-900">{warehouse.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {warehouse.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {warehouse.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {whStock.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {warehouses.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            No locations found.
          </div>
        )}
      </div>
    </div>
  );
}
