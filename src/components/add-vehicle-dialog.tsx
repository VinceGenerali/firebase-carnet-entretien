'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Car, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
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
import { lookupLicensePlate } from '@/lib/actions';
import { useAppContext } from '@/context/app-context';
import type { Vehicle } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const licensePlateSchema = z.object({
  licensePlate: z.string().min(1, 'License plate is required').max(8),
});

const manualEntrySchema = z.object({
  nickname: z.string().min(1, 'Nickname is required'),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().min(1900, 'Invalid year').max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(1, 'License plate is required'),
  imageId: z.string().optional(),
});

type FoundVehicleData = Omit<Vehicle, 'id' | 'nickname'>;

export function AddVehicleDialog() {
  const { addVehicle, vehicles } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'plate' | 'manual' | 'found'>('plate');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundVehicle, setFoundVehicle] = useState<FoundVehicleData | null>(null);

  const plateForm = useForm<z.infer<typeof licensePlateSchema>>({
    resolver: zodResolver(licensePlateSchema),
    defaultValues: { licensePlate: '' },
  });

  const manualForm = useForm<z.infer<typeof manualEntrySchema>>({
    resolver: zodResolver(manualEntrySchema),
  });

  const handlePlateSubmit = async (values: z.infer<typeof licensePlateSchema>) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await lookupLicensePlate(values.licensePlate);
      if (result) {
        setFoundVehicle(result);
        manualForm.reset({ ...result, nickname: '' });
        setStep('found');
      } else {
        setError('Vehicle not found. Please try again or enter details manually.');
        manualForm.reset({ ...manualForm.getValues(), licensePlate: values.licensePlate });
      }
    } catch (e) {
      setError('An error occurred during lookup. Please enter details manually.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (values: z.infer<typeof manualEntrySchema>) => {
    addVehicle({ ...values, imageId: values.imageId || 'default-vehicle' });
    resetAndClose();
  };

  const handleAddFoundVehicle = () => {
     const nickname = manualForm.getValues('nickname');
    if (!nickname) {
        manualForm.setError("nickname", { type: "manual", message: "Nickname is required." });
        return;
    }
    if(foundVehicle) {
        addVehicle({ ...foundVehicle, nickname });
        resetAndClose();
    }
  };

  const resetAndClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setStep('plate');
      plateForm.reset();
      manualForm.reset();
      setError(null);
      setFoundVehicle(null);
    }, 300);
  };

  const isAddDisabled = vehicles.length >= 4;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={isAddDisabled}>
          <Car className="mr-2 h-4 w-4" /> Add Vehicle
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Add a New Vehicle</DialogTitle>
          <DialogDescription>
            {step === 'plate' && 'Enter your license plate to find your vehicle automatically.'}
            {step === 'found' && 'We found your vehicle! Give it a nickname to add it.'}
            {step === 'manual' && 'Please provide your vehicle\'s details.'}
          </DialogDescription>
        </DialogHeader>

        {isAddDisabled && (
           <Alert variant="destructive">
            <AlertTitle>Limit Reached</AlertTitle>
            <AlertDescription>
                You have reached the maximum of 4 vehicles. Please remove a vehicle to add a new one.
            </AlertDescription>
           </Alert>
        )}

        {step === 'plate' && !isAddDisabled &&(
          <Form {...plateForm}>
            <form onSubmit={plateForm.handleSubmit(handlePlateSubmit)} className="space-y-4">
              <FormField
                control={plateForm.control}
                name="licensePlate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>License Plate</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., FAST1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => { setStep('manual'); manualForm.reset({licensePlate: plateForm.getValues('licensePlate')}) }}>
                  Enter Manually
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Find Vehicle
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {(step === 'found' || step === 'manual') && !isAddDisabled && (
          <Form {...manualForm}>
            <form
              onSubmit={manualForm.handleSubmit(handleManualSubmit)}
              className="space-y-4"
            >
              {step === 'found' && foundVehicle && (
                 <Alert>
                    <Car className="h-4 w-4" />
                    <AlertTitle>Vehicle Found!</AlertTitle>
                    <AlertDescription>
                        {foundVehicle.year} {foundVehicle.make} {foundVehicle.model}
                    </AlertDescription>
                </Alert>
              )}
              
              <FormField
                control={manualForm.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nickname</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., The Red Rocket" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {step === 'manual' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={manualForm.control} name="make" render={({ field }) => (<FormItem><FormLabel>Make</FormLabel><FormControl><Input placeholder="e.g., Apex" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={manualForm.control} name="model" render={({ field }) => (<FormItem><FormLabel>Model</FormLabel><FormControl><Input placeholder="e.g., Strive" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={manualForm.control} name="year" render={({ field }) => (<FormItem><FormLabel>Year</FormLabel><FormControl><Input type="number" placeholder="e.g., 2023" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={manualForm.control} name="licensePlate" render={({ field }) => (<FormItem><FormLabel>License Plate</FormLabel><FormControl><Input placeholder="e.g., FAST1" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                </>
              )}
              
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                {step === 'manual' && <Button type="submit">Save Vehicle</Button>}
                {step === 'found' && <Button type="button" onClick={handleAddFoundVehicle}>Add Vehicle</Button>}
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
