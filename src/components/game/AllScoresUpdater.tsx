'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { Player } from '@/lib/types';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export type ScoreUpdateData = {
    playerName: string;
    points: number;
};

interface AllScoresUpdaterProps {
  players: Player[];
  maxPoints: number;
  onScoreUpdate: (updates: ScoreUpdateData[]) => Promise<void>;
  isSpades: boolean;
}

const formSchema = z.object({
  scores: z.array(
    z.object({
      playerName: z.string(),
      points: z.coerce.number().int('Points must be a whole number.'),
    })
  ),
});

export function AllScoresUpdater({ players, maxPoints, onScoreUpdate, isSpades }: AllScoresUpdaterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      scores: players.map(p => ({ playerName: p.name, points: 0 })),
    },
  });

  // Keep the form in sync with active players
  useState(() => {
    form.reset({
        scores: players.map(p => ({ playerName: p.name, points: 0 })),
    });
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: 'scores',
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const updates = values.scores.filter(s => s.points !== 0);
    if (updates.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No scores entered',
            description: 'Please enter points for at least one player.',
        });
        return;
    }
    
    setIsLoading(true);
    
    try {
        await onScoreUpdate(updates);
        form.reset({
            scores: players.map(p => ({ playerName: p.name, points: 0 })),
        });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update scores.',
      });
    } finally {
      setIsLoading(false);
    }
  }


  return (
    <>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Update Scores</CardTitle>
          <CardDescription>Add points for each active player and update all at once.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fields.map((field, index) => {
                  const player = players[index];
                  if (!player) return null; // Should not happen if fields are in sync
                  return (
                      <div key={field.id} className="p-4 border rounded-lg">
                          <FormField
                              control={form.control}
                              name={`scores.${index}.points`}
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel className='font-semibold'>{player.name}</FormLabel>
                                  <FormControl>
                                      <Input type="number" placeholder="Points to add" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                          />
                      </div>
                  )
                })}
              </div>
              {players.length > 0 ? (
                <div className="flex justify-end">
                    <Button type="submit" disabled={isLoading} size="lg">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4"/>}
                        Update All Scores
                    </Button>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">The game has concluded.</p>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );
}
