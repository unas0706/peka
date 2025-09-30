'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { Player } from '@/lib/types';
import { useState } from 'react';
import { preventDataInconsistenciesAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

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
  const [pendingUpdates, setPendingUpdates] = useState<ScoreUpdateData[] | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      scores: players.map(p => ({ playerName: p.name, points: 0 })),
    },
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
    setPendingUpdates(updates);
  }

  const handleConfirmUpdate = async () => {
    if (!pendingUpdates) return;
    
    setIsLoading(true);
    setPendingUpdates(null);
    
    try {
      let finalUpdates: ScoreUpdateData[] = [];
      
      if (isSpades) {
        finalUpdates = pendingUpdates;
      } else {
        for (const update of pendingUpdates) {
          const player = players.find(p => p.name === update.playerName);
          if (!player) continue;

          const result = await preventDataInconsistenciesAction({
            playerName: player.name,
            previousScore: player.score,
            newPoints: update.points,
            maxPoints: maxPoints,
          });

          if (!result.isValid && result.reason) {
            toast({
              variant: 'destructive',
              title: `Invalid points for ${player.name}`,
              description: result.reason,
            });
          }
          finalUpdates.push({ playerName: player.name, points: result.correctedPoints });
        }
      }

      if (finalUpdates.length > 0) {
        await onScoreUpdate(finalUpdates);
        form.reset({
            scores: players.map(p => ({ playerName: p.name, points: 0 })),
        });
      }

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
          <CardDescription>Add points for each player and update all at once.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fields.map((field, index) => {
                  const player = players[index];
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
              <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading} size="lg">
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4"/>}
                      Update All Scores
                  </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <AlertDialog open={!!pendingUpdates} onOpenChange={() => setPendingUpdates(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Score Updates</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to add the following points?
            </AlertDialogDescription>
            <div className="text-sm text-muted-foreground">
                <ul className="mt-2 list-disc list-inside">
                  {pendingUpdates?.map(u => (
                    <li key={u.playerName}><strong>{u.playerName}:</strong> {u.points} points</li>
                  ))}
                </ul>
              </div>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmUpdate}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
