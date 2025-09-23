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
export const TASK_NAMES = {
  'Inspection': 'Contrôle technique',
  'Oil Change': "Vidange d'huile",
  'Tire Replacement': 'Remplacement des pneus',
  'A/C Recharge': 'Recharge de climatisation',
  'Custom': 'Personnalisé'
} as const;


export type MaintenanceTaskName = keyof typeof TASK_NAMES;

export type MaintenanceTask = {
  id: string;
  vehicleId: string;
  taskName: MaintenanceTaskName;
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
