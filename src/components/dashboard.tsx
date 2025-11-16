'use client';

import { useFormState } from 'react-dom';
import { calculateFootprint } from '@/app/actions';
import { FootprintForm } from '@/components/footprint-form';
import { ResultsDisplay } from '@/components/results-display';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { FormState } from '@/lib/schema';

export function Dashboard() {
  const initialState: FormState = {
    dailyFootprint: undefined,
    monthlyFootprint: undefined,
    predictions: undefined,
    recommendations: undefined,
    explanation: undefined,
    error: undefined,
    fieldErrors: {},
  };
  const [state, formAction] = useFormState(calculateFootprint, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error && !state.fieldErrors) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state.error, state.fieldErrors, toast]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <FootprintForm formAction={formAction} fieldErrors={state.fieldErrors} />
      </div>
      <div className="lg:col-span-3">
        <ResultsDisplay results={state} />
      </div>
    </div>
  );
}
