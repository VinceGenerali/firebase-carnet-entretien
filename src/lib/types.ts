export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  nickname: string;
  licensePlate: string;
  imageId: string;
};

export type MaintenanceStatus = 'Upcoming' | 'Overdue' | 'Completed';

export type MaintenanceTask = {
  id: string;
  vehicleId: string;
  taskName: 'Inspection' | 'Oil Change' | 'Tire Replacement' | 'A/C Recharge' | 'Custom';
  customTaskName?: string;
  serviceDescription: string;
  mileage: number;
  date: string;
  status: MaintenanceStatus;
  documents: Document[];
};

export type Document = {
  id: string;
  name: string;
  url: string; // Could be a placeholder URL
  type: 'pdf' | 'image';
};
