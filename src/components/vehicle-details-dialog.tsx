'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import Image from 'next/image';

import type { Vehicle } from '@/lib/types';
import type { MaintenanceTipsOutput } from '@/ai/flows/ai-powered-maintenance-tips';
import { getAiTips } from '@/lib/actions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { VehicleDetails } from './vehicle-details';
import placeholderData from '@/lib/placeholder-images.json';

interface VehicleDetailsDialogProps {
  vehicle: Vehicle;
}

export function VehicleDetailsDialog({ vehicle }: VehicleDetailsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [aiContent, setAiContent] = useState<MaintenanceTipsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !aiContent && !isLoading) {
      setIsLoading(true);
      getAiTips(vehicle.model)
        .then(setAiContent)
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, aiContent, vehicle.model, isLoading]);

  const placeholder =
    placeholderData.placeholderImages.find((p) => p.id === vehicle.imageId) ||
    placeholderData.placeholderImages.find((p) => p.id === 'default-vehicle')!;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center">
          Voir les détails <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
         <DialogHeader className="p-0">
           <div className="relative h-48 md:h-64 w-full">
                <Image
                src={placeholder.imageUrl}
                alt={placeholder.description}
                fill
                className="object-cover rounded-t-lg"
                data-ai-hint={placeholder.imageHint}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                    <DialogTitle className="text-4xl font-bold text-white font-headline">
                        {vehicle.nickname}
                    </DialogTitle>
                    <DialogDescription className="text-lg text-white/90">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                    </DialogDescription>
                </div>
            </div>
        </DialogHeader>
        <div className="p-6 pt-0 overflow-y-auto">
          {isLoading && !aiContent ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-4">Chargement des détails...</p>
            </div>
          ) : (
            <VehicleDetails vehicle={vehicle} aiContent={aiContent} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
