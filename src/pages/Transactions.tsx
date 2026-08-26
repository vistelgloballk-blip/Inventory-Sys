import React, { useState } from 'react';
import { useStore } from '../store';
import { ArrowRightLeft, FileText, Plus, ArrowRight } from 'lucide-react';
import { generateRefNumber } from '../lib/utils';
import { format } from 'date-fns';
import { TransactionLine, TransactionType, ItemCondition } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function Transactions() {
  const { transactions, warehouses, items, addTransaction, currentUser } = useStore();
  const [view, setView] = useState<'list' | 'create'>('list');

  // Form State
  const [txType, setTxType] = useState<TransactionType>('Outbound');
  const [sourceId, setSourceId] = useState('');
  const [destId, setDestId] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<Omit<TransactionLine, 'id'>[]>([]);

  // Line Entry State
  const [selectedItemId, setSelectedItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [serial, setSerial] = useState('');
  const [condition, setCondition] = useState<ItemCondition>('New');

  const handleAddLine = () => {
    if (!selectedItemId || qty <= 0) return;
    const item = items.find(i => i.id === selectedItemId);
    if (!item) return;

    setLines([
      ...lines, 
      { 
        itemId: selectedItemId, 
        quantity: qty, 
        condition, 
        ...(item.trackingType === 'Serial' ? { serialNumber: serial } : {}) 
      }
    ]);
    setSelectedItemId('');
    setQty(1);
    setSerial('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return alert('Add at least one item');
    if (txType === 'Transfer' && (!sourceId || !destId)) return alert('Select source and destination');
    if ((txType === 'Outbound' || txType === 'Return') && !sourceId) return alert('Select source warehouse');
    
    let prefix = 'TRX';
    if (txType === 'Outbound') prefix = 'OUT';
    if (txType === 'Inbound') prefix = 'GRN';
    if (txType === 'Transfer') prefix = 'TRF';

    addTransaction({
      referenceNumber: generateRefNumber(prefix),
      type: txType,
      sourceWarehouseId: sourceId || undefined,
      destWarehouseId: destId || undefined,
      notes,
      createdBy: currentUser?.id || 'sys',
      lines: lines.map(l => ({ ...l, id: uuidv4() }))
    });

    setView('list');
    setLines([]);
    setNotes('');
  };

  if (view === 'create') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Transaction</h1>
            <p className="text-sm text-slate-500">Create a material movement document.</p>
          </div>
          <button 
            onClick={() => setView('list')}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2"
          >
            Cancel
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900">Type</label>
                <select 
                  value={txType} 
                  onChange={(e) => setTxType(e.target.value as TransactionType)}
                  className="w-full p-2 border border-slate-300 rounded-md text-sm"
                >
                  <option value="Outbound">Outbound (Issue)</option>
                  <option value="Inbound">Inbound (Receive)</option>
                  <option value="Transfer">Transfer (WH to WH)</option>
                  <option value="Return">Return (Site to WH)</option>
                </select>
              </div>

              {(txType === 'Outbound' || txType === 'Transfer' || txType === 'Return') && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900">Source Location</label>
                  <select 
                    value={sourceId} 
                    onChange={(e) => setSourceId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-md text-sm"
                    required
                  >
                    <option value="">Select Location...</option>
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              )}

              {(txType === 'Inbound' || txType === 'Transfer' || txType === 'Return') && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900">Destination Location</label>
                  <select 
                    value={destId} 
                    onChange={(e) => setDestId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-md text-sm"
                    required
                  >
                    <option value="">Select Location...</option>
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-6 space-y-4">
              <h3 className="font-semibold text-slate-900">Material Items</h3>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Item / SKU</label>
                    <select 
                      value={selectedItemId}
                      onChange={(e) => setSelectedItemId(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                    >
                      <option value="">Select Item...</option>
                      {items.map(i => <option key={i.id} value={i.id}>{i.sku} - {i.name}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Qty</label>
                    <input 
                      type="number" min="1" 
                      value={qty} onChange={e => setQty(Number(e.target.value))}
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Serial (if applicable)</label>
                    <input 
                      type="text" 
                      value={serial} onChange={e => setSerial(e.target.value)}
                      placeholder="Scan/Type..."
                      className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                      disabled={!selectedItemId || items.find(i => i.id === selectedItemId)?.trackingType !== 'Serial'}
                    />
                  </div>

                  <button 
                    type="button" 
                    onClick={handleAddLine}
                    disabled={!selectedItemId}
                    className="w-full bg-slate-900 text-white p-2 rounded-md text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                  >
                    Add Line
                  </button>
                </div>
              </div>

              {/* Line Items Table */}
              {lines.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2 font-medium text-slate-600">Item</th>
                        <th className="px-4 py-2 font-medium text-slate-600">Qty</th>
                        <th className="px-4 py-2 font-medium text-slate-600">Serial</th>
                        <th className="px-4 py-2 font-medium text-slate-600">Condition</th>
                        <th className="px-4 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lines.map((line, idx) => {
                        const item = items.find(i => i.id === line.itemId);
                        return (
                          <tr key={idx}>
                            <td className="px-4 py-2 font-medium">{item?.name}</td>
                            <td className="px-4 py-2">{line.quantity}</td>
                            <td className="px-4 py-2 text-slate-500">{line.serialNumber || '-'}</td>
                            <td className="px-4 py-2">{line.condition}</td>
                            <td className="px-4 py-2 text-right">
                              <button 
                                type="button" 
                                onClick={() => setLines(lines.filter((_, i) => i !== idx))}
                                className="text-red-600 hover:text-red-800 font-medium text-xs"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-6">
              <label className="text-sm font-medium text-slate-900 block mb-2">Remarks / Notes</label>
              <textarea 
                value={notes} onChange={e => setNotes(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-md text-sm"
                rows={3}
                placeholder="Optional delivery notes or remarks..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={() => setView('list')}
                className="px-6 py-2 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Submit for Approval
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">Document history (Delivery Notes, Outbounds, Returns).</p>
        </div>
        <button 
          onClick={() => setView('create')}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Transaction
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Ref Number</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice().reverse().map((tx) => {
                const source = warehouses.find(w => w.id === tx.sourceWarehouseId);
                const dest = warehouses.find(w => w.id === tx.destWarehouseId);

                return (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        {tx.referenceNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {tx.type}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="truncate max-w-[120px]" title={source?.name || 'External'}>{source?.name || 'External'}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[120px]" title={dest?.name || 'External'}>{dest?.name || 'External'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        tx.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        tx.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-blue-600 hover:text-blue-800 font-medium">View</button>
                    </td>
                  </tr>
                );
              })}
              
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
