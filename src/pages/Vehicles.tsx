import React, { useState } from 'react';
import { useStore } from '../store';
import { Truck, LogOut, Check } from 'lucide-react';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

export function Vehicles() {
  const { vehicleLogs, transactions, addVehicleLog, checkoutVehicle } = useStore();
  
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [txId, setTxId] = useState('');

  const activeLogs = vehicleLogs.filter(l => !l.timeOut);
  const pastLogs = vehicleLogs.filter(l => !!l.timeOut);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber || !driverName || !txId) return;
    
    addVehicleLog({
      gatePassId: `GP-${Date.now().toString().slice(-6)}`,
      vehicleNumber,
      driverName,
      transactionId: txId,
      timeIn: new Date().toISOString()
    });
    
    setVehicleNumber('');
    setDriverName('');
    setTxId('');
  };

  const handleCheckout = (id: string) => {
    checkoutVehicle(id, new Date().toISOString());
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vehicle Logs & Gate Pass</h1>
        <p className="text-sm text-slate-500">Track inbound and outbound vehicles tied to transactions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">New Gate Pass (IN)</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-900 block mb-1">Vehicle Number</label>
                <input 
                  type="text" required
                  value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md text-sm"
                  placeholder="e.g. WP-CA-1234"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-900 block mb-1">Driver Name</label>
                <input 
                  type="text" required
                  value={driverName} onChange={e => setDriverName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-900 block mb-1">Link Transaction</label>
                <select 
                  required
                  value={txId} onChange={e => setTxId(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md text-sm"
                >
                  <option value="">Select Transaction...</option>
                  {transactions.filter(t => t.status === 'Completed').map(t => (
                    <option key={t.id} value={t.id}>{t.referenceNumber}</option>
                  ))}
                </select>
              </div>
              <button 
                type="submit"
                className="w-full bg-slate-900 text-white p-2 rounded-md text-sm font-medium hover:bg-slate-800"
              >
                Log Vehicle IN
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                Currently In Yard
              </h2>
            </div>
            {activeLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No vehicles currently in yard.</div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="bg-white border-b border-slate-100 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Gate Pass</th>
                    <th className="px-4 py-3 font-medium">Vehicle</th>
                    <th className="px-4 py-3 font-medium">Time In</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{log.gatePassId}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{log.vehicleNumber}</p>
                        <p className="text-xs text-slate-500">{log.driverName}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {format(new Date(log.timeIn), 'HH:mm')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button 
                          onClick={() => handleCheckout(log.id)}
                          className="text-xs font-medium bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded hover:bg-slate-50"
                        >
                          Checkout OUT
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Recent Departures</h2>
            </div>
            {pastLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No recent departures.</div>
            ) : (
              <table className="w-full text-sm text-left">
                <tbody className="divide-y divide-slate-100">
                  {pastLogs.slice(-5).reverse().map(log => (
                    <tr key={log.id} className="text-slate-500">
                      <td className="px-4 py-3">{log.gatePassId}</td>
                      <td className="px-4 py-3">{log.vehicleNumber}</td>
                      <td className="px-4 py-3 text-right">
                        Out at {log.timeOut ? format(new Date(log.timeOut), 'HH:mm') : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
