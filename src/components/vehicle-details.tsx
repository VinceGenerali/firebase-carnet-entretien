'use client';

import { useAppContext } from '@/context/app-context';
import type { Vehicle } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MaintenanceList } from './maintenance-list';
import { AddMaintenanceDialog } from './add-maintenance-dialog';
import { DocumentList } from './document-list';
import { AiTipsCard } from './ai-tips-card';

interface VehicleDetailsProps {
  vehicle: Vehicle;
  aiContent: { tips: string; news: string };
}

export function VehicleDetails({ vehicle, aiContent }: VehicleDetailsProps) {
  const { getTasksByVehicleId } = useAppContext();
  const tasks = getTasksByVehicleId(vehicle.id);
  
  const upcomingTasks = tasks.filter(t => t.status === 'Upcoming' || t.status === 'Overdue');
  const completedTasks = tasks.filter(t => t.status === 'Completed');

  return (
    <Tabs defaultValue="schedule" className="space-y-4">
      <div className="flex justify-between items-center">
        <TabsList>
          <TabsTrigger value="schedule">Planning</TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="ai-tips">Conseils IA</TabsTrigger>
        </TabsList>
        <AddMaintenanceDialog vehicleId={vehicle.id} />
      </div>

      <TabsContent value="schedule" className="space-y-4">
        <MaintenanceList tasks={upcomingTasks} />
      </TabsContent>
      <TabsContent value="history" className="space-y-4">
        <MaintenanceList tasks={completedTasks} />
      </TabsContent>
      <TabsContent value="documents" className="space-y-4">
        <DocumentList tasks={tasks} />
      </TabsContent>
      <TabsContent value="ai-tips" className="space-y-4">
        <AiTipsCard tips={aiContent.tips} news={aiContent.news} />
      </TabsContent>
    </Tabs>
  );
}
