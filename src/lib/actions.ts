'use server';

import { getMaintenanceTips } from '@/ai/flows/ai-powered-maintenance-tips';
import type { Vehicle } from '@/lib/types';
import { MOCK_VEHICLES } from './mock-data';

// Simuler un court délai pour les appels API
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function lookupLicensePlate(
  licensePlate: string
): Promise<Omit<Vehicle, 'id' | 'nickname'> | null> {
  await sleep(1500); // Simuler le délai du réseau
  const upperCasePlate = licensePlate.toUpperCase();
  
  const foundVehicle = MOCK_VEHICLES.find(v => v.licensePlate === upperCasePlate);

  if (foundVehicle) {
    return {
      make: foundVehicle.make,
      model: foundVehicle.model,
      year: foundVehicle.year,
      licensePlate: foundVehicle.licensePlate,
      imageId: foundVehicle.imageId,
    };
  }

  // Quelques autres exemples codés en dur
  const simDB: { [key: string]: Omit<Vehicle, 'id' | 'nickname'> } = {
    'MYRIDE': { make: 'Momentum', model: 'Pulse', year: 2021, licensePlate: 'MYRIDE', imageId: 'black-truck' },
  };

  if (simDB[upperCasePlate]) {
    return simDB[upperCasePlate];
  }

  return null;
}

export async function getAiTips(vehicleModel: string) {
  try {
    const tips = await getMaintenanceTips({ vehicleModel });
    return tips;
  } catch (error) {
    console.error('Erreur lors de la récupération des conseils IA:', error);
    return {
      tips: 'Impossible de charger les conseils alimentés par l\'IA pour le moment. Veuillez réessayer plus tard.',
      news: 'Le fil d\'actualités est actuellement indisponible.',
    };
  }
}
