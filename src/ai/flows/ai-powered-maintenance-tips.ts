'use server';

/**
 * @fileOverview AI-powered maintenance tips flow. This flow takes a vehicle model as input and returns AI-curated
 * maintenance tips and relevant news.
 *
 * - getMaintenanceTips - A function that handles the retrieval of maintenance tips and news.
 * - MaintenanceTipsInput - The input type for the getMaintenanceTips function.
 * - MaintenanceTipsOutput - The return type for the getMaintenanceTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MaintenanceTipsInputSchema = z.object({
  vehicleModel: z.string().describe('The model of the vehicle.'),
});
export type MaintenanceTipsInput = z.infer<typeof MaintenanceTipsInputSchema>;

const MaintenanceTipsOutputSchema = z.object({
  tips: z.string().describe('AI-curated maintenance tips for the vehicle.'),
  news: z.string().describe('Relevant news articles for the vehicle.'),
});
export type MaintenanceTipsOutput = z.infer<typeof MaintenanceTipsOutputSchema>;

export async function getMaintenanceTips(input: MaintenanceTipsInput): Promise<MaintenanceTipsOutput> {
  return maintenanceTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'maintenanceTipsPrompt',
  input: {schema: MaintenanceTipsInputSchema},
  output: {schema: MaintenanceTipsOutputSchema},
  prompt: `You are an AI assistant specializing in providing maintenance tips and relevant news for vehicles.

  Based on the vehicle model provided, curate helpful maintenance tips and any relevant news articles.

  Vehicle Model: {{{vehicleModel}}}

  Tips:
  News: `,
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
