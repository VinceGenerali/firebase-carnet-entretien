'use client';

import Link from 'next/link';
import { History, Wrench, Calendar, Gauge } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAppContext } from '@/context/app-context';
import type { Vehicle } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function HistoryPage() {
  const { maintenanceTasks, vehicles, getTaskName } = useAppContext();

  const completedTasks = maintenanceTasks
    .filter(task => task.status === 'Completed')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
  const tasksByVehicle = completedTasks.reduce((acc, task) => {
    const vehicle = vehicles.find(v => v.id === task.vehicleId);
    if (!vehicle) return acc;
    
    if (!acc[vehicle.id]) {
      acc[vehicle.id] = {
        vehicle,
        tasks: [],
      };
    }
    acc[vehicle.id].tasks.push(task);
    return acc;
  }, {} as Record<string, { vehicle: Vehicle, tasks: typeof completedTasks }>);

  const vehicleHistories = Object.values(tasksByVehicle);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Historique d'entretien</h1>
      
      {vehicleHistories.length > 0 ? (
        <Accordion type="multiple" defaultValue={vehicleHistories.map(vh => vh.vehicle.id)} className="w-full max-w-4xl mx-auto space-y-4">
          {vehicleHistories.map(({ vehicle, tasks }) => (
            <AccordionItem key={vehicle.id} value={vehicle.id} className="bg-card border rounded-lg">
              <AccordionTrigger className="p-4 text-xl font-semibold hover:no-underline">
                <Link href={`/vehicles/${vehicle.id}`} className="hover:underline">{vehicle.nickname}</Link>
              </AccordionTrigger>
              <AccordionContent className="p-4 pt-0">
                <div className="space-y-3">
                  {tasks.map(task => (
                    <div key={task.id} className="p-3 border-l-4 border-primary/50 bg-muted/50 rounded-r-md">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold flex items-center gap-2">
                          <Wrench className="w-4 h-4 text-primary" />
                          {getTaskName(task)}
                        </p>
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" /> {format(new Date(task.date), 'dd MMM yyyy', { locale: fr })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 ml-6">{task.serviceDescription}</p>
                       <p className="text-sm text-muted-foreground mt-1 ml-6 flex items-center gap-1.5">
                          <Gauge className="w-4 h-4" /> {task.mileage.toLocaleString('fr-FR')} km
                        </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg border border-dashed max-w-3xl mx-auto">
            <div className="flex justify-center mb-4">
                <div className="bg-primary/10 rounded-full p-4">
                    <History className="h-10 w-10 text-primary" />
                </div>
            </div>
          <h2 className="text-xl font-semibold mb-2">Aucun historique pour le moment</h2>
          <p className="text-muted-foreground">Les tâches d'entretien terminées apparaîtront ici.</p>
        </div>
      )}
    </div>
  );
}
