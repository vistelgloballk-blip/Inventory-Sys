import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { 
  Item, Stock, Transaction, User, Warehouse, VehicleLog,
  TransactionStatus, TransactionLine
} from '../types';

interface StoreState {
  currentUser: User | null;
  users: User[];
  warehouses: Warehouse[];
  items: Item[];
  stocks: Stock[];
  transactions: Transaction[];
  vehicleLogs: VehicleLog[];
  
  setCurrentUser: (user: User | null) => void;
  
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'status'>) => void;
  approveTransaction: (id: string, approverId: string, finalApproval?: boolean) => void;
  rejectTransaction: (id: string) => void;
  
  addVehicleLog: (log: Omit<VehicleLog, 'id'>) => void;
  checkoutVehicle: (id: string, timeOut: string) => void;
}

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Admin User', role: 'Admin', email: 'admin@test.com' },
  { id: 'u2', name: 'John (Officer)', role: 'Warehouse Officer', email: 'officer@test.com' },
  { id: 'u3', name: 'Sarah (Manager)', role: 'Manager', email: 'manager@test.com' },
  { id: 'u4', name: 'Mike (Management)', role: 'Management', email: 'management@test.com' },
];

const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: 'w1', name: 'National Main Warehouse', type: 'Main Warehouse', location: 'Capital City' },
  { id: 'w2', name: 'Northern Regional Hub', type: 'Regional Warehouse', parentId: 'w1', location: 'North District' },
  { id: 'w3', name: 'Sub WH Alpha', type: 'Sub Warehouse', parentId: 'w2', location: 'City A' },
  { id: 'w4', name: 'Site Colombo 01', type: 'Site', parentId: 'w3', location: 'Colombo 01' },
];

const INITIAL_ITEMS: Item[] = [
  { id: 'i1', sku: 'TEL-RRU-5500', name: 'Huawei RRU 5500', category: 'Telecom Eq', trackingType: 'Serial', minStock: 10, clientOwner: 'Dialog' },
  { id: 'i2', sku: 'TEL-BBU-3900', name: 'Huawei BBU 3900', category: 'Telecom Eq', trackingType: 'Serial', minStock: 5 },
  { id: 'i3', sku: 'CBL-FIB-24C', name: 'Fiber Cable 24 Core (m)', category: 'Cabling', trackingType: 'Quantity', minStock: 1000 },
];

const INITIAL_STOCK: Stock[] = [
  { id: 's1', warehouseId: 'w1', itemId: 'i3', quantity: 5000, condition: 'New' },
  { id: 's2', warehouseId: 'w1', itemId: 'i1', quantity: 1, serialNumber: 'SN-R55-001', condition: 'New' },
  { id: 's3', warehouseId: 'w1', itemId: 'i1', quantity: 1, serialNumber: 'SN-R55-002', condition: 'New' },
  { id: 's4', warehouseId: 'w2', itemId: 'i2', quantity: 1, serialNumber: 'SN-B39-001', condition: 'Used' },
];

export const useStore = create<StoreState>((set, get) => ({
  currentUser: INITIAL_USERS[0],
  users: INITIAL_USERS,
  warehouses: INITIAL_WAREHOUSES,
  items: INITIAL_ITEMS,
  stocks: INITIAL_STOCK,
  transactions: [],
  vehicleLogs: [],
  
  setCurrentUser: (user) => set({ currentUser: user }),
  
  addTransaction: (tx) => {
    const newTx: Transaction = {
      ...tx,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      status: 'Pending',
      approvedBy: []
    };
    set((state) => ({ transactions: [...state.transactions, newTx] }));
  },
  
  approveTransaction: (id, approverId, finalApproval) => {
    set((state) => {
      const txIndex = state.transactions.findIndex(t => t.id === id);
      if (txIndex === -1) return state;
      
      const tx = state.transactions[txIndex];
      const newStatus: TransactionStatus = finalApproval ? 'Completed' : 'Approved Manager';
      
      const updatedTx = {
        ...tx,
        status: newStatus,
        approvedBy: [...(tx.approvedBy || []), approverId]
      };
      
      const newTransactions = [...state.transactions];
      newTransactions[txIndex] = updatedTx;
      
      let newStocks = [...state.stocks];
      
      // If fully approved/completed, we process inventory movement
      if (newStatus === 'Completed') {
        tx.lines.forEach((line) => {
          // Outbound/Transfer: Deduct from source
          if (tx.sourceWarehouseId) {
            if (tx.lines[0].serialNumber) {
               // Remove specific serial
               newStocks = newStocks.filter(s => !(s.warehouseId === tx.sourceWarehouseId && s.itemId === line.itemId && s.serialNumber === line.serialNumber));
            } else {
               // Deduct quantity
               const stockIndex = newStocks.findIndex(s => s.warehouseId === tx.sourceWarehouseId && s.itemId === line.itemId && s.condition === line.condition);
               if (stockIndex > -1) {
                 newStocks[stockIndex] = { ...newStocks[stockIndex], quantity: newStocks[stockIndex].quantity - line.quantity };
                 // Clean up zero stock
                 if (newStocks[stockIndex].quantity <= 0) {
                   newStocks.splice(stockIndex, 1);
                 }
               }
            }
          }
          
          // Inbound/Transfer: Add to dest
          if (tx.destWarehouseId) {
            if (line.serialNumber) {
              newStocks.push({
                id: uuidv4(),
                warehouseId: tx.destWarehouseId,
                itemId: line.itemId,
                quantity: line.quantity,
                serialNumber: line.serialNumber,
                batchNumber: line.batchNumber,
                condition: line.condition
              });
            } else {
              const stockIndex = newStocks.findIndex(s => s.warehouseId === tx.destWarehouseId && s.itemId === line.itemId && s.condition === line.condition);
              if (stockIndex > -1) {
                newStocks[stockIndex] = { ...newStocks[stockIndex], quantity: newStocks[stockIndex].quantity + line.quantity };
              } else {
                newStocks.push({
                  id: uuidv4(),
                  warehouseId: tx.destWarehouseId,
                  itemId: line.itemId,
                  quantity: line.quantity,
                  batchNumber: line.batchNumber,
                  condition: line.condition
                });
              }
            }
          }
        });
      }
      
      return { transactions: newTransactions, stocks: newStocks };
    });
  },
  
  rejectTransaction: (id) => {
    set((state) => ({
      transactions: state.transactions.map(t => 
        t.id === id ? { ...t, status: 'Rejected' } : t
      )
    }));
  },
  
  addVehicleLog: (log) => {
    set((state) => ({
      vehicleLogs: [...state.vehicleLogs, { ...log, id: uuidv4() }]
    }));
  },
  
  checkoutVehicle: (id, timeOut) => {
    set((state) => ({
      vehicleLogs: state.vehicleLogs.map(l => 
        l.id === id ? { ...l, timeOut } : l
      )
    }));
  }
}));
