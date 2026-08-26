import React from 'react';
import { useStore } from '../store';
import { Package, Warehouse, CheckSquare, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { warehouses, items, stocks, transactions } = useStore();

  const totalStock = stocks.reduce((acc, curr) => acc + curr.quantity, 0);
  const pendingApprovals = transactions.filter(t => t.status === 'Pending' || t.status === 'Approved Manager').length;

  const stockByWarehouse = warehouses.map(w => {
    const whStock = stocks.filter(s => s.warehouseId === w.id).reduce((acc, curr) => acc + curr.quantity, 0);
    return { name: w.name, Stock: whStock };
  });

  const lowStockAlerts = items.map(item => {
    const totalForItem = stocks.filter(s => s.itemId === item.id).reduce((acc, curr) => acc + curr.quantity, 0);
    return { item, total: totalForItem, isLow: totalForItem < item.minStock };
  }).filter(x => x.isLow);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Real-time overview of your inventory network.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Warehouses" value={warehouses.length} icon={Warehouse} />
        <StatCard title="Total Items (SKUs)" value={items.length} icon={Package} />
        <StatCard title="Total Stock Units" value={totalStock} icon={Package} />
        <StatCard 
          title="Pending Approvals" 
          value={pendingApprovals} 
          icon={CheckSquare} 
          alert={pendingApprovals > 0} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-6">Stock Distribution by Location</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockByWarehouse} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="Stock" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Low Stock Alerts</h2>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          
          <div className="flex-1 overflow-auto">
            {lowStockAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <CheckSquare className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">Stock levels are healthy</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {lowStockAlerts.map(({ item, total }) => (
                  <li key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-900">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs opacity-80">{item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{total}</p>
                      <p className="text-xs opacity-80">Min: {item.minStock}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, alert }: { title: string, value: number, icon: any, alert?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${alert ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
