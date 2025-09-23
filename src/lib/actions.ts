'use server';

import { getMaintenanceTips } from '@/ai/flows/ai-powered-maintenance-tips';
import type { Vehicle } from '@/lib/types';
import { MOCK_VEHICLES } from './mock-data';

// Simulate a short delay for API calls
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function lookupLicensePlate(
  licensePlate: string
): Promise<Omit<Vehicle, 'id' | 'nickname'> | null> {
  await sleep(1500); // Simulate network delay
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

  // A few other hardcoded examples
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
    console.error('Error fetching AI tips:', error);
    return {
      tips: 'Could not load AI-powered tips at this time. Please try again later.',
      news: 'News feed is currently unavailable.',
    };
  }
}
