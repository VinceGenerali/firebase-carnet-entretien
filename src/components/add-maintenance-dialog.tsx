'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/app-context';
import type { MaintenanceTask } from '@/lib/types';

const maintenanceSchema = z.object({
  taskName: z.enum(['Inspection', 'Oil Change', 'Tire Replacement', 'A/C Recharge', 'Custom']),
  customTaskName: z.string().optional(),
  serviceDescription: z.string().min(1, 'Description is required.'),
  mileage: z.coerce.number().min(0, 'Mileage must be a positive number.'),
  date: z.date({ required_error: 'A date is required.' }),
}).refine(data => {
    if (data.taskName === 'Custom') {
        return !!data.customTaskName && data.customTaskName.length > 0;
    }
    return true;
}, {
    message: 'Custom task name is required.',
    path: ['customTaskName'],
});

interface AddMaintenanceDialogProps {
  vehicleId: string;
}

export function AddMaintenanceDialog({ vehicleId }: AddMaintenanceDialogProps) {
  const { addMaintenanceTask } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  
  const form = useForm<z.infer<typeof maintenanceSchema>>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
        serviceDescription: '',
        mileage: 0,
    }
  });

  const taskName = form.watch('taskName');

  const handleSubmit = (values: z.infer<typeof maintenanceSchema>) => {
    const taskData: Omit<MaintenanceTask, 'id'> = {
        ...values,
        vehicleId,
        date: format(values.date, 'yyyy-MM-dd'),
        status: 'Upcoming',
        documents: [],
    };
    addMaintenanceTask(taskData);
    setIsOpen(false);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Maintenance Task</DialogTitle>
          <DialogDescription>
            Log a new maintenance task or schedule a future reminder.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField control={form.control} name="taskName" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Task Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a task type" /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Oil Change">Oil Change</SelectItem>
                                <SelectItem value="Tire Replacement">Tire Replacement</SelectItem>
                                <SelectItem value="Inspection">Inspection</SelectItem>
                                <SelectItem value="A/C Recharge">A/C Recharge</SelectItem>
                                <SelectItem value="Custom">Custom</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />

                {taskName === 'Custom' && (
                    <FormField control={form.control} name="customTaskName" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Custom Task Name</FormLabel>
                            <FormControl><Input placeholder="e.g., Brake Pad Replacement" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                )}

                <FormField control={form.control} name="serviceDescription" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl><Textarea placeholder="Describe the service..." {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="mileage" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mileage</FormLabel>
                            <FormControl><Input type="number" placeholder="e.g., 25000" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="date" render={({ field }) => (
                        <FormItem className="flex flex-col pt-2">
                             <FormLabel>Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date('1900-01-01')} initialFocus />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                
                <DialogFooter className="pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button type="submit">Save Task</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
