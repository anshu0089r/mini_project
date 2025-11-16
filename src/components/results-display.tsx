'use client';

import type { FormState } from '@/lib/schema';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Label } from 'recharts';
import { TrendingUp, CalendarDays, CheckCircle, Info, Lightbulb } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const chartConfig = {
  footprint: {
    label: 'CO2e (kg)',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export function ResultsDisplay({ results }: { results: FormState }) {
  const { dailyFootprint, monthlyFootprint, predictions, recommendations, explanation } =
    results;

  const chartData =
    predictions?.map((value, index) => ({
      day: `Day ${index + 1}`,
      footprint: value,
    })) || [];

  if (dailyFootprint === undefined) {
    return (
      <Card className="flex h-full flex-col items-center justify-center p-8 text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Your Eco-Report</CardTitle>
          <CardDescription>
            Fill out the form to see your carbon footprint analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Info className="mx-auto h-16 w-16 text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Daily Footprint
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dailyFootprint?.toFixed(2) ?? <Skeleton className="h-8 w-24" />}
            </div>
            <p className="text-xs text-muted-foreground">kg CO2e per day</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Est. Monthly Footprint
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {monthlyFootprint?.toFixed(2) ?? (
                <Skeleton className="h-8 w-24" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">kg CO2e per month</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Next 7 Days Footprint Prediction</CardTitle>
          <CardDescription>
            An AI-powered forecast of your carbon emissions for the upcoming
            week.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis>
                <Label
                  value="CO2e (kg)"
                  angle={-90}
                  position="insideLeft"
                  style={{ textAnchor: 'middle' }}
                />
              </YAxis>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="footprint" fill="var(--color-footprint)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
        {explanation && (
          <CardFooter>
            <p className="text-xs text-muted-foreground">{explanation}</p>
          </CardFooter>
        )}
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary" /> Personalized Recommendations
          </CardTitle>
          <CardDescription>
            Simple steps you can take to reduce your environmental impact.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {recommendations?.map((rec, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                <span>{rec}</span>
              </li>
            )) ??
              Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-5 flex-grow" />
                </li>
              ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
