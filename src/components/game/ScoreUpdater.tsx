'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { Player } from '@/lib/types';
import { useState } from 'react';
import { preventDataInconsistenciesAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus } from 'lucide-react';

interface ScoreUpdaterProps {
  player: Player;
  maxPoints: number;
  onScoreUpdate: (playerName: string, newScore: number) => void;
  isSpades: boolean;
}

const formSchema = z.object({
  points: z.coerce.number().int('Points must be a whole number.'),
});

export function ScoreUpdater({ player, maxPoints, onScoreUpdate, isSpades }: ScoreUpdaterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      points: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (values.points === 0) return;
    setIsLoading(true);
    try {
      // For non-spades games, the AI validation is useful.
      // For spades, we just add points.
      let correctedPoints = values.points;
      if (!isSpades) {
        const result = await preventDataInconsistenciesAction({
            playerName: player.name,
            previousScore: player.score,
            newPoints: values.points,
            maxPoints: maxPoints,
        });

        if (!result.isValid && result.reason) {
            toast({
            variant: 'destructive',
            title: `Invalid points for ${player.name}`,
            description: result.reason,
            });
        }
        correctedPoints = result.correctedPoints;
      }
      
      const newScore = player.score + correctedPoints;
      onScoreUpdate(player.name, newScore);
      
      toast({
        title: `Score Updated for ${player.name}`,
        description: `${correctedPoints > 0 ? '+' : ''}${correctedPoints} points. New score: ${newScore}`,
      })
      
      form.reset({ points: 0 });

    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update score.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-4 border rounded-lg">
        <p className="font-semibold mb-2">{player.name}</p>
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
            <FormField
            control={form.control}
            name="points"
            render={({ field }) => (
                <FormItem className="flex-1">
                <FormControl>
                    <Input type="number" placeholder="Points to add" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <Button type="submit" disabled={isLoading} size="icon">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4"/>}
                <span className="sr-only">Add points</span>
            </Button>
        </form>
        </Form>
    </div>
  );
}
