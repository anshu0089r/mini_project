'use server';

import { z } from 'zod';
import { getAuth } from 'firebase/auth';
import { addDoc, collection, getFirestore } from 'firebase/firestore';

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
import { initializeFirebase } from '@/firebase';

async function getHistoricalData(uid?: string): Promise<string> {
  // In a real app, this would fetch data for the user from Firestore
  // For now, we'll use sample data and append the new record.
  const sampleData = `date,transport_usage,transport_distance,electricity_consumption,food_habits,waste_production,daily_footprint
2024-07-01,car,20,8,non-veg,1.5,10.2
2024-07-02,bus,15,7,non-veg,1.2,8.5
2024-07-03,bike,10,6,veg,0.8,3.9
2024-07-04,car,25,9,non-veg,1.8,12.1
2024-07-05,bus,18,7.5,veg,1,5.1
2024-07-06,bike,12,5.5,veg,0.7,3.5
2024-07-07,car,30,10,non-veg,2,14.3`;
  return sampleData;
}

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

    const breakdown = {
      transport: transportFootprint,
      electricity: electricityFootprint,
      food: foodFootprint,
      waste: wasteFootprint,
    };

    const { app } = initializeFirebase();
    const auth = getAuth(app);
    const user = auth.currentUser;
    const db = getFirestore(app);

    const [recommendationsResult, predictionResult] = await Promise.all([
      getPersonalizedRecommendations({
        transportUsage,
        electricityConsumption,
        foodHabits: foodHabits,
        wasteHabits: `produces ${wasteProduction}kg of waste daily`,
        dailyFootprint,
      }),
      (async () => {
        const historicalData = await getHistoricalData(user?.uid);
        
        const today = new Date().toISOString().split('T')[0];
        const newRecord = `\n${today},${transportUsage},${transportDistance},${electricityConsumption},${foodHabits},${wasteProduction},${dailyFootprint.toFixed(3)}`;
        const combinedData = historicalData + newRecord;

        return predictFutureFootprint({
          historicalData: combinedData,
        });
      })(),
      (async () => {
        if (user) {
          try {
            await addDoc(collection(db, 'users', user.uid, 'footprintHistory'), {
              ...validatedFields.data,
              dailyFootprint,
              createdAt: new Date().toISOString(),
            });
          } catch (e) {
            console.error("Failed to write to Firestore:", e);
            // Don't block the user, just log the error
          }
        }
      })()
    ]);

    return {
      dailyFootprint,
      monthlyFootprint,
      breakdown,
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
