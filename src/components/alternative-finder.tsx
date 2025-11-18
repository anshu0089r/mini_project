'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { findAlternative } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Recycle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Finding...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" /> Find Alternative
        </>
      )}
    </Button>
  );
}

export function AlternativeFinder() {
  const [alternative, setAlternative] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAction = async (formData: FormData) => {
    const item = formData.get('item') as string;
    if (!item) {
      setError('Please enter an item or habit.');
      return;
    }
    setError(null);
    const result = await findAlternative(item);
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
      setAlternative(null);
    } else {
      setAlternative(result.alternative || null);
    }
  };

  return (
    <Card className="shadow-2xl rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl font-headline">
          <Recycle className="text-primary h-8 w-8" />
          Eco-Friendly Alternative Finder
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="item" className="font-semibold">
              Enter a product or habit
            </Label>
            <Input
              id="item"
              name="item"
              placeholder="e.g., plastic bags, driving alone"
            />
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>
          <SubmitButton />
        </form>

        {alternative && (
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <h3 className="font-headline text-lg font-semibold text-primary">
              Sustainable Alternative:
            </h3>
            <p className="mt-2 text-foreground">{alternative}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
