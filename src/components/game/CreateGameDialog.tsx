'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import type { Game, GameCategory } from '@/lib/types';
import { Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { createGame, ensureUsersExist } from '@/app/actions';

interface CreateGameDialogProps {
  children: React.ReactNode;
  category: GameCategory;
  onGameCreated: (game: Game) => void;
}

const playerSchema = z.object({
  name: z.string().min(1, 'Player name is required.'),
});

const formSchema = z.object({
  maxPoints: z.coerce.number().min(1, 'Max points must be at least 1.'),
  players: z.array(playerSchema).min(2, 'At least 2 players are required.'),
});

export function CreateGameDialog({ children, category, onGameCreated }: CreateGameDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      maxPoints: 100,
      players: [{ name: user?.username ?? '' }, { name: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'players',
  });
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    
    const gameId = 'game-' + Math.random().toString(36).substr(2, 9);
    const playerNames = values.players.map(p => p.name);

    const newGame: Game = {
      id: gameId,
      category,
      maxPoints: values.maxPoints,
      players: playerNames.map(name => ({ name, score: 0, status: 'active' })),
      createdAt: new Date().toISOString(),
      status: 'ongoing',
    };
    
    try {
      await ensureUsersExist(playerNames);
      await createGame(newGame);

      onGameCreated(newGame);
      toast({
        title: 'Game Created!',
        description: `Your new ${category} game is ready.`,
      });
      setOpen(false);
      form.reset({
        maxPoints: 100,
        players: [{ name: user?.username ?? '' }, { name: '' }],
      });
      router.push(`/games/${category.toLowerCase().replace(/\s+/g, '-')}/${gameId}`);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create the game.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
            form.reset({
                maxPoints: 100,
                players: [{ name: user?.username ?? '' }, { name: '' }],
            });
        }
    }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Create New {category} Game</DialogTitle>
          <DialogDescription>Set up the players and rules for your new game.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="maxPoints"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Points</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Players</FormLabel>
              <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                  <FormField
                    key={field.id}
                    control={form.control}
                    name={`players.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Input placeholder={`Player ${index + 1}`} {...field} disabled={index === 0 && !!user}/>
                          </FormControl>
                          {fields.length > 2 && index > 0 && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ name: '' })}
              >
                Add Player
              </Button>
            </div>
            
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Game
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
