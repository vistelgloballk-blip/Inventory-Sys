import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Warehouses } from './pages/Warehouses';
import { Items } from './pages/Items';
import { Transactions } from './pages/Transactions';
import { Approvals } from './pages/Approvals';
import { Vehicles } from './pages/Vehicles';
import { useStore } from './store';

export default function App() {
  const { currentUser, users, setCurrentUser } = useStore();

  return (
    <BrowserRouter>
      {/* Role Switcher for Demo Purposes */}
      <div className="fixed bottom-4 right-4 z-50 bg-white shadow-lg border border-slate-200 rounded-lg p-3 flex flex-col gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Demo Role Switcher</label>
        <select 
          value={currentUser?.id} 
          onChange={(e) => {
            const user = users.find(u => u.id === e.target.value);
            if (user) setCurrentUser(user);
          }}
          className="text-sm p-1.5 border border-slate-300 rounded bg-slate-50"
        >
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
          ))}
        </select>
      </div>

      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="warehouses" element={<Warehouses />} />
          <Route path="items" element={<Items />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
