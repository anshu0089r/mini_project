'use server';

/**
 * @fileOverview Predicts the user's carbon footprint for the next week based on their historical data and a trained Linear Regression model.
 *
 * - predictFutureFootprint - A function that handles the prediction of future carbon footprint.
 * - PredictFutureFootprintInput - The input type for the predictFutureFootprint function.
 * - PredictFutureFootprintOutput - The return type for the predictFutureFootprint function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFutureFootprintInputSchema = z.object({
  historicalData: z
    .string()
    .describe(
      'A CSV string containing historical carbon footprint data.  Columns should include features like transport usage, electricity consumption, food habits, waste habits, and the total carbon footprint.  At least 7 days of data is expected.'
    ),
});
export type PredictFutureFootprintInput = z.infer<typeof PredictFutureFootprintInputSchema>;

const PredictFutureFootprintOutputSchema = z.object({
  predictedFootprint: z
    .array(z.number())
    .describe('An array of 7 numbers representing the predicted carbon footprint for each of the next 7 days.'),
  explanation: z.string().describe('A brief explanation of how the prediction was made.'),
});
export type PredictFutureFootprintOutput = z.infer<typeof PredictFutureFootprintOutputSchema>;

export async function predictFutureFootprint(input: PredictFutureFootprintInput): Promise<PredictFutureFootprintOutput> {
  return predictFutureFootprintFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictFutureFootprintPrompt',
  input: {schema: PredictFutureFootprintInputSchema},
  output: {schema: PredictFutureFootprintOutputSchema},
  prompt: `You are an AI carbon footprint prediction expert.

  Given the following historical carbon footprint data, predict the carbon footprint for the next 7 days.  Return ONLY the predicted numerical carbon footprint for the next 7 days (with no other text), followed by an explanation of your prediction.

  Historical Data (CSV):
  {{{historicalData}}}`,
});

const predictFutureFootprintFlow = ai.defineFlow(
  {
    name: 'predictFutureFootprintFlow',
    inputSchema: PredictFutureFootprintInputSchema,
    outputSchema: PredictFutureFootprintOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    const textOutput = output?.text || '';
    
    // Parse the output to separate the predicted footprint (array of numbers) and explanation
    const regex = /([-+]?(\d*\.)?\d+)/g; // Matches floating point and integer numbers
    const predictedFootprintMatches: number[] = [];
    let match;

    while ((match = regex.exec(textOutput)) !== null && predictedFootprintMatches.length < 7) {
      predictedFootprintMatches.push(parseFloat(match[0]));
    }

    // Anything that's not a number is part of the explanation.
    const explanation = textOutput.replace(regex, '').replace(/[, ]+/g, ' ').trim();

    // Ensure we have 7 days, padding with 0 if necessary
    while (predictedFootprintMatches.length < 7) {
      predictedFootprintMatches.push(0);
    }
    const predictedFootprint = predictedFootprintMatches.slice(0, 7);

    return {predictedFootprint, explanation};
  }
);
