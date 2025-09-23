'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Wrench, Calendar, Gauge, Check, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAppContext } from '@/context/app-context';
import type { MaintenanceTask, MaintenanceStatus, Vehicle } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const statusConfig: Record<MaintenanceStatus, { icon: React.ElementType, color: string }> = {
    'Completed': { icon: Check, color: 'text-green-500' },
    'Upcoming': { icon: Clock, color: 'text-blue-500' },
    'Overdue': { icon: AlertTriangle, color: 'text-red-500' },
};


export default function NotificationsPage() {
  const { maintenanceTasks, vehicles, updateTaskStatus, getTaskName } = useAppContext();
  const { toast } = useToast();
  const [isPushEnabled, setIsPushEnabled] = useState(false);
  const [isPushLoading, setIsPushLoading] = useState(true);

  useEffect(() => {
    // Vérifier si les notifications sont déjà activées au chargement
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.ready.then(registration => {
        registration.pushManager.getSubscription().then(subscription => {
          setIsPushEnabled(!!subscription);
          setIsPushLoading(false);
        });
      });
    } else {
        setIsPushLoading(false);
    }
  }, []);

  const notifications = maintenanceTasks
    .filter(task => task.status === 'Upcoming' || task.status === 'Overdue')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getVehicleForTask = (taskId: string): Vehicle | undefined => {
    const task = maintenanceTasks.find(t => t.id === taskId);
    return vehicles.find(v => v.id === task?.vehicleId);
  };
  
  const handleEnablePush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        toast({
            variant: 'destructive',
            title: 'Notifications Push non supportées',
            description: 'Votre navigateur ne supporte pas les notifications push.',
        });
        return;
    }

    try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        const permission = await Notification.requestPermission();
        
        if (permission !== 'granted') {
            toast({
                variant: 'destructive',
                title: 'Permission refusée',
                description: "Vous n'avez pas autorisé les notifications.",
            });
            return;
        }

        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, // Vous devrez générer et ajouter cette clé
        });
        
        console.log('Push Subscription: ', JSON.stringify(subscription));

        // TODO: Envoyez l'objet 'subscription' à votre serveur
        
        setIsPushEnabled(true);
        toast({
            title: 'Notifications activées !',
            description: 'Vous recevrez désormais des rappels pour vos entretiens.',
        });
    } catch (error) {
        console.error('Erreur lors de l\'activation des notifications push:', error);
        toast({
            variant: 'destructive',
            title: 'Erreur',
            description: "Impossible d'activer les notifications push.",
        });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-headline">Notifications</h1>
         {!isPushLoading && (
          <Button onClick={handleEnablePush} disabled={isPushEnabled}>
              <Bell className="mr-2 h-4 w-4" />
              {isPushEnabled ? 'Notifications activées' : 'Activer les notifications push'}
          </Button>
         )}
      </div>
      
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
