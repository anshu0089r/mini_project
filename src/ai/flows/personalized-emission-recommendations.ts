'use server';

/**
 * @fileOverview A flow to provide personalized recommendations to reduce carbon emissions based on user data.
 *
 * - `getPersonalizedRecommendations` - A function that takes user input data and returns personalized recommendations.
 * - `PersonalizedRecommendationsInput` - The input type for the `getPersonalizedRecommendations` function.
 * - `PersonalizedRecommendationsOutput` - The return type for the `getPersonalizedRecommendations` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the user's data
const PersonalizedRecommendationsInputSchema = z.object({
  transportUsage: z
    .string()
    .describe('Mode of transportation used (bike, car, bus).'),
  electricityConsumption: z
    .number()
    .describe('Daily electricity consumption in kWh.'),
  foodHabits: z.string().describe('Dietary habits (veg/non-veg).'),
  wasteHabits: z.string().describe('Waste management habits.'),
  dailyFootprint: z.number().describe('The calculated daily carbon footprint'),
});
export type PersonalizedRecommendationsInput = z.infer<
  typeof PersonalizedRecommendationsInputSchema
>;

// Define the output schema for the personalized recommendations
const PersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('A list of personalized recommendations to reduce emissions.'),
});
export type PersonalizedRecommendationsOutput = z.infer<
  typeof PersonalizedRecommendationsOutputSchema
>;

// Exported function to get personalized recommendations
export async function getPersonalizedRecommendations(
  input: PersonalizedRecommendationsInput
): Promise<PersonalizedRecommendationsOutput> {
  return personalizedEmissionRecommendationsFlow(input);
}

// Define the prompt for generating personalized recommendations
const personalizedEmissionRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedEmissionRecommendationsPrompt',
  input: {schema: PersonalizedRecommendationsInputSchema},
  output: {schema: PersonalizedRecommendationsOutputSchema},
  prompt: `Based on the user's daily habits and calculated carbon footprint, provide personalized recommendations to reduce their emissions.

User Data:
- Transportation: {{{transportUsage}}}
- Electricity Consumption: {{{electricityConsumption}}} kWh
- Food Habits: {{{foodHabits}}}
- Waste Habits: {{{wasteHabits}}}
- Daily Carbon Footprint: {{{dailyFootprint}}} kg CO2e

Recommendations:`, // Ensure the output is an array of strings.
});

// Define the Genkit flow for generating personalized recommendations
const personalizedEmissionRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedEmissionRecommendationsFlow',
    inputSchema: PersonalizedRecommendationsInputSchema,
    outputSchema: PersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedEmissionRecommendationsPrompt(input);
    return output!;
  }
);
