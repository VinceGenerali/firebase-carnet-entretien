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
import { InputMask } from './ui/input-mask';

const licensePlateSchema = z.object({
  licensePlate: z.string().min(9, 'La plaque d\'immatriculation est requise et doit être complète.').max(9, 'La plaque d\'immatriculation est trop longue.'),
});

const manualEntrySchema = z.object({
  nickname: z.string().min(1, 'Le surnom est requis'),
  make: z.string().min(1, 'La marque est requise'),
  model: z.string().min(1, 'Le modèle est requis'),
  year: z.coerce.number().min(1900, 'Année invalide').max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(9, 'La plaque d\'immatriculation est requise et doit être complète.').max(9, 'La plaque d\'immatriculation est trop longue.'),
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
        setError('Véhicule non trouvé. Veuillez réessayer ou entrer les détails manuellement.');
        manualForm.reset({ ...manualForm.getValues(), licensePlate: values.licensePlate });
      }
    } catch (e) {
      setError('Une erreur est survenue lors de la recherche. Veuillez entrer les détails manuellement.');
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
        manualForm.setError("nickname", { type: "manual", message: "Le surnom est requis." });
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
          <Car className="mr-2 h-4 w-4" /> Ajouter un véhicule
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Ajouter un nouveau véhicule</DialogTitle>
          <DialogDescription>
            {step === 'plate' && 'Entrez votre plaque d\'immatriculation pour trouver votre véhicule automatiquement.'}
            {step === 'found' && 'Nous avons trouvé votre véhicule ! Donnez-lui un surnom pour l\'ajouter.'}
            {step === 'manual' && 'Veuillez fournir les détails de votre véhicule.'}
          </DialogDescription>
        </DialogHeader>

        {isAddDisabled && (
           <Alert variant="destructive">
            <AlertTitle>Limite atteinte</AlertTitle>
            <AlertDescription>
                Vous avez atteint le maximum de 4 véhicules. Veuillez supprimer un véhicule pour en ajouter un nouveau.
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
                    <FormLabel>Plaque d'immatriculation</FormLabel>
                    <FormControl>
                      <InputMask
                        mask="XX-NNN-XX"
                        placeholder="AA-123-BB"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => { setStep('manual'); manualForm.reset({licensePlate: plateForm.getValues('licensePlate')}) }}>
                  Saisie manuelle
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Trouver le véhicule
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
                    <AlertTitle>Véhicule trouvé !</AlertTitle>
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
                    <FormLabel>Surnom</FormLabel>
                    <FormControl>
                      <Input placeholder="ex: La Flèche Rouge" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {step === 'manual' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={manualForm.control} name="make" render={({ field }) => (<FormItem><FormLabel>Marque</FormLabel><FormControl><Input placeholder="ex: Apex" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={manualForm.control} name="model" render={({ field }) => (<FormItem><FormLabel>Modèle</FormLabel><FormControl><Input placeholder="ex: Strive" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={manualForm.control} name="year" render={({ field }) => (<FormItem><FormLabel>Année</FormLabel><FormControl><Input type="number" placeholder="ex: 2023" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={manualForm.control} name="licensePlate" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Plaque d'immatriculation</FormLabel>
                            <FormControl>
                                <InputMask 
                                    mask="XX-NNN-XX"
                                    placeholder="AA-123-BB"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                  </div>
                </>
              )}
              
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline">Annuler</Button></DialogClose>
                {step === 'manual' && <Button type="submit">Enregistrer le véhicule</Button>}
                {step === 'found' && <Button type="button" onClick={handleAddFoundVehicle}>Ajouter le véhicule</Button>}
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
