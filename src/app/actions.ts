'use server';

import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';

import { getPersonalizedRecommendations } from '@/ai/flows/personalized-emission-recommendations';
import { predictFutureFootprint } from '@/ai/flows/predict-future-footprint';
import { getAlternative } from '@/ai/flows/get-alternative';
import {
  ELECTRICITY_EMISSION_FACTOR,
  FOOD_EMISSION_FACTORS,
  TRANSPORT_EMISSION_FACTORS,
  WASTE_EMISSION_FACTOR,
} from '@/lib/constants';
import { formSchema, FormState } from '@/lib/schema';

export async function calculateFootprint(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = formSchema.safeParse({
    transportUsage: formData.get('transportUsage'),
    transportDistance: formData.get('transportDistance'),
    electricityConsumption: formData.get('electricityConsumption'),
    foodHabits: formData.get('foodHabits'),
    wasteProduction: formData.get('wasteProduction'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid form data. Please check your inputs.',
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const {
    transportUsage,
    transportDistance,
    electricityConsumption,
    foodHabits,
    wasteProduction,
  } = validatedFields.data;

  try {
    const transportFootprint =
      TRANSPORT_EMISSION_FACTORS[transportUsage] * transportDistance;
    const electricityFootprint =
      ELECTRICITY_EMISSION_FACTOR * electricityConsumption;
    const foodFootprint = FOOD_EMISSION_FACTORS[foodHabits];
    const wasteFootprint = WASTE_EMISSION_FACTOR * wasteProduction;

    const dailyFootprint =
      transportFootprint + electricityFootprint + foodFootprint + wasteFootprint;
    const monthlyFootprint = dailyFootprint * 30;

    const [recommendationsResult, predictionResult] = await Promise.all([
      getPersonalizedRecommendations({
        transportUsage,
        electricityConsumption,
        foodHabits: foodHabits,
        wasteHabits: `produces ${wasteProduction}kg of waste daily`,
        dailyFootprint,
      }),
      (async () => {
        const csvPath = path.join(process.cwd(), 'src', 'lib', 'sample-data.csv');
        const historicalData = await fs.readFile(csvPath, 'utf8');

        const today = new Date().toISOString().split('T')[0];
        const newRecord = `\n${today},${transportUsage},${transportDistance},${electricityConsumption},${foodHabits},${wasteProduction},${dailyFootprint.toFixed(
          3
        )}`;
        const combinedData = historicalData + newRecord;

        return predictFutureFootprint({
          historicalData: combinedData,
        });
      })(),
    ]);

    return {
      dailyFootprint,
      monthlyFootprint,
      recommendations: recommendationsResult.recommendations,
      predictions: predictionResult.predictedFootprint,
      explanation: predictionResult.explanation,
    };
  } catch (e) {
    console.error(e);
    const error = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return {
      error,
    };
  }
}

export async function findAlternative(
  item: string
): Promise<{ alternative?: string; error?: string }> {
  try {
    const result = await getAlternative({ item });
    return { alternative: result.alternative };
  } catch (e) {
    console.error(e);
    const error =
      e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { error };
  }
}
