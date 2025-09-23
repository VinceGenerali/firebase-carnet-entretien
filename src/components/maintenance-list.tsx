'use client';

import { useState } from 'react';
import { FileText, Wrench, Calendar, Gauge, Check, Clock, AlertTriangle } from 'lucide-react';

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

const statusConfig: Record<MaintenanceStatus, { icon: React.ElementType, color: string }> = {
    'Completed': { icon: Check, color: 'text-green-500' },
    'Upcoming': { icon: Clock, color: 'text-blue-500' },
    'Overdue': { icon: AlertTriangle, color: 'text-red-500' },
};

export function MaintenanceList({ tasks: initialTasks }: MaintenanceListProps) {
  const [filter, setFilter] = useState<MaintenanceStatus | 'all'>('all');
  const { updateTaskStatus } = useAppContext();
  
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
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Upcoming">Upcoming</SelectItem>
            <SelectItem value="Overdue">Overdue</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length > 0 ? (
        <div className="space-y-4">
          {filteredTasks.map(task => {
            const StatusIcon = statusConfig[task.status].icon;
            return (
              <Card key={task.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-primary" />
                        {task.taskName === 'Custom' ? task.customTaskName : task.taskName}
                      </CardTitle>
                      <CardDescription className="mt-1">{task.serviceDescription}</CardDescription>
                    </div>
                    <Badge variant={task.status === 'Overdue' ? 'destructive' : 'secondary'} className="capitalize">
                      <StatusIcon className={`mr-1.5 h-3.5 w-3.5 ${statusConfig[task.status].color}`} />
                      {task.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground border-t pt-3">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(task.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><Gauge className="w-4 h-4" /> {task.mileage.toLocaleString()} miles</span>
                    </div>
                     {task.status !== 'Completed' && (
                        <Button size="sm" onClick={() => handleStatusChange(task.id, 'Completed')}>
                            <Check className="mr-2 h-4 w-4" /> Mark as Completed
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
          <p className="text-muted-foreground">No maintenance tasks match the current filter.</p>
        </div>
      )}
    </div>
  );
}
