import type { Vehicle, MaintenanceTask } from './types';

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: '1',
    make: 'Apex',
    model: 'Strive',
    year: 2023,
    nickname: 'La Flèche Rouge',
    licensePlate: 'FAST1',
    imageId: 'red-sports-car',
  },
  {
    id: '2',
    make: 'Horizon',
    model: 'Voyager',
    year: 2022,
    nickname: 'Le Croiseur Familial',
    licensePlate: 'CRUISR',
    imageId: 'blue-sedan',
  },
  {
    id: '3',
    make: 'Terra',
    model: 'Peak',
    year: 2024,
    nickname: 'La Bête',
    licensePlate: '4X4LIFE',
    imageId: 'white-suv',
  },
];

export const MOCK_MAINTENANCE_TASKS: MaintenanceTask[] = [
  {
    id: '101',
    vehicleId: '1',
    taskName: 'Oil Change',
    serviceDescription: "Vidange d'huile synthétique et remplacement du filtre.",
    mileage: 15000,
    date: '2024-08-15',
    status: 'Upcoming',
    documents: [],
  },
  {
    id: '102',
    vehicleId: '1',
    taskName: 'Tire Replacement',
    serviceDescription: 'Remplacement des quatre pneus par des pneus performance.',
    mileage: 12500,
    date: '2024-05-20',
    status: 'Completed',
    documents: [
      { id: 'doc1', name: 'Facture_Pneus.pdf', url: '#', type: 'pdf' },
    ],
  },
  {
    id: '103',
    vehicleId: '2',
    taskName: 'Inspection',
    serviceDescription: 'Contrôle technique annuel.',
    mileage: 25000,
    date: '2024-06-30',
    status: 'Completed',
    documents: [],
  },
  {
    id: '104',
    vehicleId: '3',
    taskName: 'A/C Recharge',
    serviceDescription: 'Vérification du système de climatisation et recharge de réfrigérant.',
    mileage: 5500,
    date: '2024-07-05',
    status: 'Overdue',
    documents: [],
  },
];
