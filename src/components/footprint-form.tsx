'use client';

import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Bike,
  Bus,
  Car,
  Zap,
  Leaf,
  Trash2,
  Loader2,
  Sprout,
  Beef,
} from 'lucide-react';
import type { FormState } from '@/lib/schema';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full text-lg py-6">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculating...
        </>
      ) : (
        'Calculate Footprint'
      )}
    </Button>
  );
}

type FootprintFormProps = {
  formAction: (payload: FormData) => void;
  fieldErrors?: FormState['fieldErrors'];
};

export function FootprintForm({
  formAction,
  fieldErrors,
}: FootprintFormProps) {
  return (
    <Card className="shadow-2xl rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl font-headline">
          <Leaf className="text-primary h-8 w-8" />
          Enter Your Daily Habits
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="transportUsage" className="flex items-center gap-2 font-semibold">
              <Car /> Transportation
            </Label>
            <Select name="transportUsage" required>
              <SelectTrigger id="transportUsage">
                <SelectValue placeholder="Select transport method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="car">
                  <div className="flex items-center gap-2">
                    <Car /> Car
                  </div>
                </SelectItem>
                <SelectItem value="bus">
                  <div className="flex items-center gap-2">
                    <Bus /> Bus
                  </div>
                </SelectItem>
                <SelectItem value="bike">
                  <div className="flex items-center gap-2">
                    <Bike /> Bike
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            {fieldErrors?.transportUsage && (
              <p className="text-sm font-medium text-destructive">
                {fieldErrors.transportUsage[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="transportDistance" className="font-semibold">Distance (km)</Label>
            <Input
              id="transportDistance"
              name="transportDistance"
              type="number"
              placeholder="e.g., 15"
              required
              step="0.1"
              min="0"
              defaultValue="10"
            />
            {fieldErrors?.transportDistance && (
              <p className="text-sm font-medium text-destructive">
                {fieldErrors.transportDistance[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="electricityConsumption"
              className="flex items-center gap-2 font-semibold"
            >
              <Zap /> Electricity Consumption (kWh)
            </Label>
            <Input
              id="electricityConsumption"
              name="electricityConsumption"
              type="number"
              placeholder="e.g., 5"
              required
              step="0.1"
              min="0"
              defaultValue="5"
            />
             {fieldErrors?.electricityConsumption && (
              <p className="text-sm font-medium text-destructive">
                {fieldErrors.electricityConsumption[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2 font-semibold">
              <Sprout /> Food Habits
            </Label>
            <Select name="foodHabits" required defaultValue="non-veg">
              <SelectTrigger id="foodHabits">
                <SelectValue placeholder="Select food habit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="veg">
                  <div className="flex items-center gap-2">
                    <Sprout /> Vegetarian
                  </div>
                </SelectItem>
                <SelectItem value="non-veg">
                  <div className="flex items-center gap-2">
                    <Beef /> Non-Vegetarian
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
             {fieldErrors?.foodHabits && (
              <p className="text-sm font-medium text-destructive">
                {fieldErrors.foodHabits[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="wasteProduction" className="flex items-center gap-2 font-semibold">
              <Trash2 /> Waste Production (kg)
            </Label>
            <Input
              id="wasteProduction"
              name="wasteProduction"
              type="number"
              placeholder="e.g., 1"
              required
              step="0.1"
              min="0"
              defaultValue="1"
            />
            {fieldErrors?.wasteProduction && (
              <p className="text-sm font-medium text-destructive">
                {fieldErrors.wasteProduction[0]}
              </p>
            )}
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
