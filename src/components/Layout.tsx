import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useStore } from '../store';
import { 
  LayoutDashboard, 
  Warehouse, 
  Package, 
  ArrowRightLeft, 
  CheckSquare, 
  Truck,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { cn } from '../lib/utils';

export function Layout() {
  const { currentUser } = useStore();

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/warehouses', icon: Warehouse, label: 'Warehouses' },
    { to: '/items', icon: Package, label: 'Items & Stock' },
    { to: '/transactions', icon: ArrowRightLeft, label: 'Transactions' },
    { to: '/approvals', icon: CheckSquare, label: 'Approvals' },
    { to: '/vehicles', icon: Truck, label: 'Vehicle Logs' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold tracking-tight">Vistel Global</h1>
          <p className="text-xs text-slate-400 mt-1">Inventory Management</p>
        </div>
        
        <nav className="flex-1 py-4 flex flex-col gap-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-slate-800 text-white" 
                  : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-slate-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser?.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center px-8 justify-between sticky top-0 z-10">
          <h2 className="font-semibold text-lg">System Portal</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-medium">
              Demo Environment
            </span>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
