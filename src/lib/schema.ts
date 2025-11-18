import { z } from 'zod';

export const formSchema = z.object({
  transportUsage: z.enum(['car', 'bus', 'bike'], {
    required_error: 'Please select a mode of transport.',
  }),
  transportDistance: z.coerce
    .number()
    .min(0, 'Distance must be a positive number.'),
  electricityConsumption: z.coerce
    .number()
    .min(0, 'Consumption must be a positive number.'),
  foodHabits: z.enum(['veg', 'non-veg'], {
    required_error: 'Please select your food habit.',
  }),
  wasteProduction: z.coerce
    .number()
    .min(0, 'Waste production must be a positive number.'),
});

export type FormState = {
  dailyFootprint?: number;
  monthlyFootprint?: number;
  predictions?: number[];
  recommendations?: string[];
  explanation?: string;
  breakdown?: {
    transport: number;
    electricity: number;
    food: number;
    waste: number;
  },
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
