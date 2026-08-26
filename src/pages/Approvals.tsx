import React from 'react';
import { useStore } from '../store';
import { CheckSquare, X, Check } from 'lucide-react';
import { format } from 'date-fns';

export function Approvals() {
  const { transactions, warehouses, currentUser, approveTransaction, rejectTransaction } = useStore();

  const isManager = currentUser?.role === 'Manager';
  const isManagement = currentUser?.role === 'Management';
  const isAdmin = currentUser?.role === 'Admin';

  const pendingApprovals = transactions.filter(tx => {
    if (tx.status === 'Completed' || tx.status === 'Rejected') return false;
    
    // Level 1: Manager approval needed
    if (tx.status === 'Pending') {
      return isManager || isAdmin;
    }
    
    // Level 2: Management approval needed (only if previously approved by manager)
    if (tx.status === 'Approved Manager') {
      return isManagement || isAdmin;
    }

    return false;
  });

  const handleApprove = (txId: string, currentStatus: string) => {
    if (!currentUser) return;
    // Final approval if current status is "Approved Manager" OR if it's admin doing it directly (for demo sake, let's say admin bypasses to complete)
    const isFinal = currentStatus === 'Approved Manager' || isAdmin;
    approveTransaction(txId, currentUser.id, isFinal);
  };

  const handleReject = (txId: string) => {
    rejectTransaction(txId);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Approvals Workflow</h1>
          <p className="text-sm text-slate-500">Review and authorize inventory movements.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {pendingApprovals.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-slate-400">
            <CheckSquare className="w-12 h-12 mb-4 text-slate-200" />
            <p className="text-lg font-medium text-slate-600">All caught up!</p>
            <p className="text-sm">No pending approvals require your attention.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingApprovals.map(tx => {
              const source = warehouses.find(w => w.id === tx.sourceWarehouseId);
              const dest = warehouses.find(w => w.id === tx.destWarehouseId);

              return (
                <div key={tx.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-lg text-slate-900">{tx.referenceNumber}</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          {tx.type}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">
                        Requested on {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                      </p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleReject(tx.id)}
                        className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 rounded-md text-sm font-medium transition-colors"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                      <button 
                        onClick={() => handleApprove(tx.id, tx.status)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-md text-sm font-medium transition-colors"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white border border-slate-200 rounded-lg p-4">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Route Details</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Source:</span>
                          <span className="font-medium text-slate-900">{source?.name || 'External'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Destination:</span>
                          <span className="font-medium text-slate-900">{dest?.name || 'External'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Items ({tx.lines.length})</h4>
                      <div className="space-y-1 text-sm">
                        <div className="font-medium text-slate-900">
                          Total Units: {tx.lines.reduce((acc, curr) => acc + curr.quantity, 0)}
                        </div>
                        {tx.notes && (
                          <div className="text-slate-600 italic border-l-2 border-slate-300 pl-2 mt-2">
                            "{tx.notes}"
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
