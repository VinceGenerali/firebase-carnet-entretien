'use client';

import { useState } from 'react';
import { FileText, Wrench, Calendar, Gauge, Check, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import type { MaintenanceTask, MaintenanceStatus } from '@/lib/types';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from './ui/button';
import { useAppContext } from '@/context/app-context';

interface MaintenanceListProps {
  tasks: MaintenanceTask[];
}

const statusConfig: Record<MaintenanceStatus, { icon: React.ElementType, color: string, label: string }> = {
    'Completed': { icon: Check, color: 'text-green-500', label: 'Terminée' },
    'Upcoming': { icon: Clock, color: 'text-blue-500', label: 'À venir' },
    'Overdue': { icon: AlertTriangle, color: 'text-red-500', label: 'En retard' },
};

export function MaintenanceList({ tasks: initialTasks }: MaintenanceListProps) {
  const [filter, setFilter] = useState<MaintenanceStatus | 'all'>('all');
  const { updateTaskStatus, getTaskName } = useAppContext();
  
  const filteredTasks = (filter === 'all' ? initialTasks : initialTasks.filter(task => task.status === filter))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleStatusChange = (taskId: string, newStatus: MaintenanceStatus) => {
    updateTaskStatus(taskId, newStatus);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select value={filter} onValueChange={(value: MaintenanceStatus | 'all') => setFilter(value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="Upcoming">À venir</SelectItem>
            <SelectItem value="Overdue">En retard</SelectItem>
            <SelectItem value="Completed">Terminée</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length > 0 ? (
        <div className="space-y-4">
          {filteredTasks.map(task => {
            const statusInfo = statusConfig[task.status];
            return (
              <Card key={task.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-primary" />
                        {getTaskName(task)}
                      </CardTitle>
                      <CardDescription className="mt-1">{task.serviceDescription}</CardDescription>
                    </div>
                    <Badge variant={task.status === 'Overdue' ? 'destructive' : 'secondary'} className="capitalize">
                      <statusInfo.icon className={`mr-1.5 h-3.5 w-3.5 ${statusInfo.color}`} />
                      {statusInfo.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-3">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(task.date), 'dd MMM yyyy', { locale: fr })}</span>
                      <span className="flex items-center gap-1.5"><Gauge className="w-4 h-4" /> {task.mileage.toLocaleString('fr-FR')} km</span>
                    </div>
                     {task.status !== 'Completed' && (
                        <Button size="sm" onClick={() => handleStatusChange(task.id, 'Completed')}>
                            <Check className="mr-2 h-4 w-4" /> Marquer comme terminée
                        </Button>
                    )}
                  </div>
                  {task.documents.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <h4 className="text-sm font-medium">Documents</h4>
                      <div className="flex flex-wrap gap-2">
                        {task.documents.map(doc => (
                          <Button key={doc.id} variant="outline" size="sm" asChild>
                            <a href={doc.url} target="_blank" rel="noopener noreferrer">
                              <FileText className="mr-2 h-4 w-4" /> {doc.name}
                            </a>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-background rounded-lg border border-dashed">
          <p className="text-muted-foreground">Aucune tâche d'entretien ne correspond au filtre actuel.</p>
        </div>
      )}
    </div>
  );
}
