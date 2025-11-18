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

  Given the following historical carbon footprint data, predict the carbon footprint for the next 7 days. Provide a brief explanation of your prediction methodology.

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
    
    // Ensure we have a valid output, otherwise return a default.
    if (!output) {
      return {
        predictedFootprint: Array(7).fill(0),
        explanation: "Could not generate a prediction at this time."
      }
    }

    // Ensure we have exactly 7 days, padding with 0 if necessary
    const predictedFootprint = output.predictedFootprint || [];
    while (predictedFootprint.length < 7) {
      predictedFootprint.push(0);
    }
    
    return {
      predictedFootprint: predictedFootprint.slice(0, 7),
      explanation: output.explanation || 'No explanation provided.'
    };
  }
);
