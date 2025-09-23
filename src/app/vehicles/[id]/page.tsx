import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { MOCK_VEHICLES } from '@/lib/mock-data';
import placeholderData from '@/lib/placeholder-images.json';
import { getAiTips } from '@/lib/actions';
import { VehicleDetails } from '@/components/vehicle-details';
import type { Vehicle } from '@/lib/types';

// Cette fonction simule la récupération de données d'une base de données.
async function getVehicleById(id: string) : Promise<Vehicle | undefined> {
  // In a real app, this would be a database call.
  // We'll check our mock data, but a real implementation would fetch from a persistent data source.
  const vehicle = MOCK_VEHICLES.find((v) => v.id === id);
  if (vehicle) return vehicle;

  // The context is not available on the server, so we can't check dynamically added vehicles here.
  // This page will only work for the initial mock vehicles.
  return undefined;
}

export default async function VehicleDetailPage({ params }: { params: { id: string } }) {
  const vehicle = await getVehicleById(params.id);

  if (!vehicle) {
    notFound();
  }

  const aiContent = await getAiTips(vehicle.model);

  const placeholder =
    placeholderData.placeholderImages.find((p) => p.id === vehicle.imageId) ||
    placeholderData.placeholderImages.find((p) => p.id === 'default-vehicle')!;

  return (
    <div>
      <div className="relative h-64 md:h-80 w-full">
        <Image
          src={placeholder.imageUrl}
          alt={placeholder.description}
          fill
          className="object-cover"
          data-ai-hint={placeholder.imageHint}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute top-0 left-0 p-4">
            <Button variant="outline" size="sm" asChild className="bg-black/20 text-white border-white/20 hover:bg-black/50">
                <Link href="/">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Retour aux véhicules
                </Link>
            </Button>
        </div>
        <div className="absolute bottom-0 left-0 p-6 md:p-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white font-headline">
            {vehicle.nickname}
          </h1>
          <p className="text-lg md:text-xl text-white/90">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </p>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <VehicleDetails vehicle={vehicle} aiContent={aiContent} />
      </div>
    </div>
  );
}
