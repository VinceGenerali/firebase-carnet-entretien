'use client';

import Link from 'next/link';
import { Bell, Wrench, Calendar, Gauge, Check, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAppContext } from '@/context/app-context';
import type { MaintenanceTask, MaintenanceStatus, Vehicle } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const statusConfig: Record<MaintenanceStatus, { icon: React.ElementType, color: string }> = {
    'Completed': { icon: Check, color: 'text-green-500' },
    'Upcoming': { icon: Clock, color: 'text-blue-500' },
    'Overdue': { icon: AlertTriangle, color: 'text-red-500' },
};


export default function NotificationsPage() {
  const { maintenanceTasks, vehicles, updateTaskStatus, getTaskName } = useAppContext();

  const notifications = maintenanceTasks
    .filter(task => task.status === 'Upcoming' || task.status === 'Overdue')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getVehicleForTask = (taskId: string): Vehicle | undefined => {
    const task = maintenanceTasks.find(t => t.id === taskId);
    return vehicles.find(v => v.id === task?.vehicleId);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Notifications</h1>
      
      {notifications.length > 0 ? (
        <div className="space-y-4 max-w-3xl mx-auto">
          {notifications.map(task => {
            const StatusIcon = statusConfig[task.status].icon;
            const vehicle = getVehicleForTask(task.id);
            return (
              <Card key={task.id} className="transition-all hover:shadow-md">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <StatusIcon className={`w-5 h-5 ${statusConfig[task.status].color}`} />
                                {getTaskName(task)}
                            </CardTitle>
                             {vehicle && (
                                 <CardDescription className="mt-1">
                                    Pour <Link href={`/vehicles/${vehicle.id}`} className="font-semibold text-primary hover:underline">{vehicle.nickname}</Link>
                                 </CardDescription>
                             )}
                        </div>
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(task.date), 'dd MMM yyyy', { locale: fr })}</span>
                    </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{task.serviceDescription}</p>
                   <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-3">
                        <span className="flex items-center gap-1.5"><Gauge className="w-4 h-4" /> Prévu à {task.mileage.toLocaleString('fr-FR')} km</span>
                        <Button size="sm" onClick={() => updateTaskStatus(task.id, 'Completed')}>
                            <Check className="mr-2 h-4 w-4" /> Marquer comme terminée
                        </Button>
                    </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg border border-dashed max-w-3xl mx-auto">
           <div className="flex justify-center mb-4">
                <div className="bg-primary/10 rounded-full p-4">
                    <Bell className="h-10 w-10 text-primary" />
                </div>
            </div>
          <h2 className="text-xl font-semibold mb-2">Tout est clair !</h2>
          <p className="text-muted-foreground">Vous n'avez aucune notification d'entretien en attente.</p>
        </div>
      )}
    </div>
  );
}
