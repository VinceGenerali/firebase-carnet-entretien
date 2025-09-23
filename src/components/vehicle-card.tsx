import Image from 'next/image';
import Link from 'next/link';
import { Car, ChevronRight } from 'lucide-react';

import type { Vehicle } from '@/lib/types';
import placeholderData from '@/lib/placeholder-images.json';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from './ui/button';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const placeholder =
    placeholderData.placeholderImages.find((p) => p.id === vehicle.imageId) ||
    placeholderData.placeholderImages.find((p) => p.id === 'default-vehicle')!;

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <Link href={`/vehicles/${vehicle.id}`} className="block">
        <CardHeader className="p-0">
          <div className="relative h-48 w-full">
            <Image
              src={placeholder.imageUrl}
              alt={placeholder.description}
              fill
              className="object-cover"
              data-ai-hint={placeholder.imageHint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-4">
              <h3 className="text-2xl font-bold text-white font-headline">
                {vehicle.nickname}
              </h3>
              <p className="text-sm text-white/90">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Car className="h-4 w-4" />
                    <span>{vehicle.licensePlate}</span>
                </div>
                <Button variant="ghost" size="sm" asChild>
                    <span className="flex items-center">
                        Voir les détails <ChevronRight className="h-4 w-4 ml-1" />
                    </span>
                </Button>
            </div>
        </CardContent>
      </Link>
    </Card>
  );
}
