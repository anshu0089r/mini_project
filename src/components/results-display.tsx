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
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Label, Pie, PieChart, Cell } from 'recharts';
import { TrendingUp, CalendarDays, CheckCircle, Info, Lightbulb, PieChartIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const barChartConfig = {
  footprint: {
    label: 'CO2e (kg)',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const pieChartConfig = {
  transport: { label: 'Transport', color: 'hsl(var(--chart-1))' },
  electricity: { label: 'Electricity', color: 'hsl(var(--chart-2))' },
  food: { label: 'Food', color: 'hsl(var(--chart-3))' },
  waste: { label: 'Waste', color: 'hsl(var(--chart-4))' },
} satisfies ChartConfig;

export function ResultsDisplay({ results }: { results: FormState }) {
  const { dailyFootprint, monthlyFootprint, predictions, recommendations, explanation, breakdown } =
    results;

  const barChartData =
    predictions?.map((value, index) => ({
      day: `Day ${index + 1}`,
      footprint: value,
    })) || [];
    
  const pieChartData = breakdown ? Object.entries(breakdown).map(([key, value]) => ({
    name: pieChartConfig[key as keyof typeof pieChartConfig]?.label,
    value: value,
    fill: `var(--color-${key})`
  })) : [];

  if (dailyFootprint === undefined) {
    return (
      <Card className="flex h-full flex-col items-center justify-center p-8 text-center shadow-2xl rounded-2xl bg-card">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Your Eco-Report</CardTitle>
          <CardDescription className="text-lg">
            Fill out the form to see your carbon footprint analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Info className="mx-auto h-20 w-20 text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-lg rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium font-headline">
              Daily Footprint
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {dailyFootprint?.toFixed(2) ?? <Skeleton className="h-8 w-24" />}
            </div>
            <p className="text-sm text-muted-foreground">kg CO2e per day</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium font-headline">
              Est. Monthly Footprint
            </CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {monthlyFootprint?.toFixed(2) ?? (
                <Skeleton className="h-8 w-24" />
              )}
            </div>
            <p className="text-sm text-muted-foreground">kg CO2e per month</p>
          </CardContent>
        </Card>
      </div>

       <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 font-headline text-2xl">
            <PieChartIcon className="text-primary h-7 w-7" /> Footprint Breakdown
            </CardTitle>
          <CardDescription>
            See where your emissions are coming from.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pieChartConfig} className="min-h-[250px] w-full">
            <PieChart accessibilityLayer>
                <ChartTooltip content={<ChartTooltipContent nameKey="value" hideLabel />} />
                <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Pie>
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Next 7 Days Footprint Prediction</CardTitle>
          <CardDescription>
            An AI-powered forecast of your carbon emissions for the upcoming
            week.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barChartConfig} className="min-h-[250px] w-full">
            <BarChart accessibilityLayer data={barChartData}>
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
              <Bar dataKey="footprint" fill="var(--color-footprint)" radius={8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
        {explanation && (
          <CardFooter>
            <p className="text-xs text-muted-foreground">{explanation}</p>
          </CardFooter>
        )}
      </Card>

      <Card className="shadow-lg rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 font-headline text-2xl">
            <Lightbulb className="text-primary h-7 w-7" /> Personalized Recommendations
          </CardTitle>
          <CardDescription>
            Simple steps you can take to reduce your environmental impact.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {recommendations?.map((rec, index) => (
              <li key={index} className="flex items-start gap-4">
                <CheckCircle className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
                <span className="text-base">{rec}</span>
              </li>
            )) ??
              Array.from({ length: 3 }).map((_, i) => (
                <li key={i} className="flex items-start gap-4">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-6 flex-grow" />
                </li>
              ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
