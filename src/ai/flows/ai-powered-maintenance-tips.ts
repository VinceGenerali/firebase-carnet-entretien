'use server';

/**
 * @fileOverview Flux de conseils d'entretien alimenté par l'IA. Ce flux prend un modèle de véhicule en entrée et renvoie
 * des conseils d'entretien et des actualités pertinentes sélectionnés par l'IA.
 *
 * - getMaintenanceTips - Une fonction qui gère la récupération des conseils d'entretien et des actualités.
 * - MaintenanceTipsInput - Le type d'entrée pour la fonction getMaintenanceTips.
 * - MaintenanceTipsOutput - Le type de retour pour la fonction getMaintenanceTips.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MaintenanceTipsInputSchema = z.object({
  vehicleModel: z.string().describe('Le modèle du véhicule.'),
});
export type MaintenanceTipsInput = z.infer<typeof MaintenanceTipsInputSchema>;

const MaintenanceTipsOutputSchema = z.object({
  tips: z.string().describe("Conseils d'entretien sélectionnés par l'IA pour le véhicule."),
  news: z.string().describe('Articles d\'actualités pertinents pour le véhicule.'),
});
export type MaintenanceTipsOutput = z.infer<typeof MaintenanceTipsOutputSchema>;

export async function getMaintenanceTips(input: MaintenanceTipsInput): Promise<MaintenanceTipsOutput> {
  return maintenanceTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'maintenanceTipsPrompt',
  input: {schema: MaintenanceTipsInputSchema},
  output: {schema: MaintenanceTipsOutputSchema},
  prompt: `Vous êtes un assistant IA spécialisé dans la fourniture de conseils d'entretien et d'actualités pertinentes pour les véhicules, en français.

  En fonction du modèle de véhicule fourni, sélectionnez des conseils d'entretien utiles et tous les articles d'actualités pertinents.

  Modèle de véhicule: {{{vehicleModel}}}

  Conseils:
  Actualités: `,
});

const maintenanceTipsFlow = ai.defineFlow(
  {
    name: 'maintenanceTipsFlow',
    inputSchema: MaintenanceTipsInputSchema,
    outputSchema: MaintenanceTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
