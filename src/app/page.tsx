'use client';

import { Car } from 'lucide-react';
import { AddVehicleDialog } from '@/components/add-vehicle-dialog';
import { VehicleCard } from '@/components/vehicle-card';
import { useAppContext } from '@/context/app-context';

export default function MyVehiclesPage() {
  const { vehicles } = useAppContext();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-headline">Mes Véhicules</h1>
        <AddVehicleDialog />
      </div>

      {vehicles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg border border-dashed">
            <div className="flex justify-center mb-4">
                <div className="bg-primary/10 rounded-full p-4">
                    <Car className="h-10 w-10 text-primary" />
                </div>
            </div>
          <h2 className="text-xl font-semibold mb-2">Aucun véhicule pour l'instant</h2>
          <p className="text-muted-foreground mb-4">
            Ajoutez votre premier véhicule pour commencer à gérer son entretien.
          </p>
          <AddVehicleDialog />
        </div>
      )}
    </div>
  );
}
