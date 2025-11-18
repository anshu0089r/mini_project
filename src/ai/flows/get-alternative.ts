'use server';

/**
 * @fileOverview A flow to find an eco-friendly alternative for a given product or habit.
 *
 * - `getAlternative` - A function that takes an item and returns a sustainable alternative.
 * - `GetAlternativeInput` - The input type for the `getAlternative` function.
 * - `GetAlternativeOutput` - The return type for the `getAlternative` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetAlternativeInputSchema = z.object({
  item: z.string().describe('The product or habit to find an alternative for.'),
});
export type GetAlternativeInput = z.infer<typeof GetAlternativeInputSchema>;

const GetAlternativeOutputSchema = z.object({
  alternative: z
    .string()
    .describe('A sustainable, eco-friendly alternative.'),
});
export type GetAlternativeOutput = z.infer<typeof GetAlternativeOutputSchema>;

export async function getAlternative(
  input: GetAlternativeInput
): Promise<GetAlternativeOutput> {
  return getAlternativeFlow(input);
}

const getAlternativePrompt = ai.definePrompt({
  name: 'getAlternativePrompt',
  input: { schema: GetAlternativeInputSchema },
  output: { schema: GetAlternativeOutputSchema },
  prompt: `You are an expert in sustainable living. A user wants to find an eco-friendly alternative for the following item or habit: {{{item}}}.

Provide a concise, practical, and sustainable alternative. Briefly explain why it's a better choice.`,
});

const getAlternativeFlow = ai.defineFlow(
  {
    name: 'getAlternativeFlow',
    inputSchema: GetAlternativeInputSchema,
    outputSchema: GetAlternativeOutputSchema,
  },
  async input => {
    const { output } = await getAlternativePrompt(input);
    return output!;
  }
);
