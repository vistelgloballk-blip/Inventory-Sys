export type Role = 'Warehouse Officer' | 'Manager' | 'Management' | 'Admin';
export type WarehouseType = 'Main Warehouse' | 'Regional Warehouse' | 'Sub Warehouse' | 'Site' | 'Client Office';
export type ItemCondition = 'New' | 'Used' | 'Damaged' | 'Repair' | 'Surplus';
export type TrackingType = 'Quantity' | 'Serial' | 'Batch';
export type TransactionStatus = 'Pending' | 'Approved Manager' | 'Approved Management' | 'Rejected' | 'Completed';
export type TransactionType = 'Inbound' | 'Outbound' | 'Transfer' | 'Return';

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
}

export interface Warehouse {
  id: string;
  name: string;
  type: WarehouseType;
  parentId?: string;
  location: string;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  trackingType: TrackingType;
  clientOwner?: string;
  minStock: number;
}

export interface Stock {
  id: string;
  warehouseId: string;
  itemId: string;
  quantity: number;
  serialNumber?: string;
  batchNumber?: string;
  condition: ItemCondition;
}

export interface TransactionLine {
  id: string;
  itemId: string;
  quantity: number;
  serialNumber?: string;
  batchNumber?: string;
  condition: ItemCondition;
}

export interface Transaction {
  id: string;
  referenceNumber: string; // e.g. DN-001, OUT-002
  type: TransactionType;
  sourceWarehouseId?: string;
  destWarehouseId?: string;
  status: TransactionStatus;
  lines: TransactionLine[];
  createdBy: string;
  createdAt: string;
  approvedBy?: string[]; // Array of User IDs
  notes?: string;
  vehicleGatePass?: string;
}

export interface VehicleLog {
  id: string;
  gatePassId: string;
  vehicleNumber: string;
  driverName: string;
  transactionId: string;
  timeIn: string;
  timeOut?: string;
}
