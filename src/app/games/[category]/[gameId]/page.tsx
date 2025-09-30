'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Game, GameCategory, Player } from '@/lib/types';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Trophy, Crown, ArrowLeft, UserX } from 'lucide-react';
import { AllScoresUpdater, ScoreUpdateData } from '@/components/game/AllScoresUpdater';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { addResults, getGame, updateGame } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function GamePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const categorySlug = params.category as string;
  const gameId = params.gameId as string;
  const { toast } = useToast();

  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [winner, setWinner] = useState<Player | null>(null);

  const categoryName = categorySlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') as GameCategory;

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && gameId) {
      setIsLoading(true);
      getGame(gameId).then(foundGame => {
        if (foundGame) {
          setGame(foundGame);
          if (foundGame.status === 'finished') {
             const sortedPlayers = [...foundGame.players].sort(
                (a, b) => (foundGame.category === 'Spades' ? b.score - a.score : a.score - b.score)
              );
            setWinner(sortedPlayers[0] || null);
          }
        }
        setIsLoading(false);
      });
    }
  }, [user, gameId]);

  const handleScoreUpdate = async (updates: ScoreUpdateData[]) => {
    if (!game) return;
  
    const isSpades = game.category === 'Spades';
  
    // Calculate new scores
    const playersWithNewScores = game.players.map(player => {
      const updateTotal = updates.find(u => u.playerName === player.name);
      if (updateTotal) {
        return { ...player, score: player.score + updateTotal.points };
      }
      return player;
    });
  
    // Determine player statuses (active/eliminated) for non-Spades games
    const updatedPlayers = playersWithNewScores.map(player => {
        if (!isSpades && player.score >= game.maxPoints) {
            return { ...player, status: 'eliminated' as const };
        }
        return player;
    });
  
    const newGameData: Partial<Game> = { players: updatedPlayers };
    let gameWinner: Player | null = null;
  
    // Determine if the game is over
    const activePlayers = updatedPlayers.filter(p => p.status === 'active');
  
    if (!isSpades) {
      if (activePlayers.length === 1 && updatedPlayers.length > 1) {
        // One player remains, they are the winner
        gameWinner = activePlayers[0];
      } else if (activePlayers.length === 0 && updatedPlayers.length > 1) {
        // All remaining players were eliminated in the same round.
        // The one with the lowest score among the newly eliminated wins.
        const updatedPlayerNames = updates.map(u => u.playerName);
        const lastRoundEliminated = updatedPlayers.filter(p => updatedPlayerNames.includes(p.name));
        gameWinner = lastRoundEliminated.sort((a,b) => a.score - b.score)[0];
      }
    } else { // Spades logic
      const playersAtOrOverMax = updatedPlayers.filter(p => p.score >= game.maxPoints);
      if (playersAtOrOverMax.length > 0) {
        // Highest score wins in Spades
        gameWinner = [...updatedPlayers].sort((a, b) => b.score - a.score)[0];
      }
    }
  
    try {
      if (gameWinner) {
        newGameData.status = 'finished';
        setWinner(gameWinner);
        
        await updateGame(gameId, newGameData);
        await addResults(game.category, updatedPlayers.map(p => ({ playerName: p.name, score: p.score })));
  
        setGame(prevGame => prevGame ? { ...prevGame, ...newGameData, status: 'finished' } as Game : null);
  
        toast({
          title: "Game Over!",
          description: `${gameWinner.name} has won the game!`,
        });
      } else {
        await updateGame(gameId, newGameData);
        setGame(prevGame => prevGame ? { ...prevGame, players: updatedPlayers } as Game : null);
        
        // Find newly eliminated players to announce them
        const newlyEliminated = updatedPlayers.filter(p => p.status === 'eliminated' && game.players.find(op => op.name === p.name)?.status === 'active');
        if (newlyEliminated.length > 0) {
            toast({
                title: "Player(s) Eliminated!",
                description: `${newlyEliminated.map(p => p.name).join(', ')} has been eliminated.`,
            });
        } else {
            toast({
                title: `Scores Updated!`,
                description: `Points added successfully.`,
            });
        }
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not update scores.',
      });
    }
  };


  if (authLoading || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center container text-center">
            <div>
                <h1 className="text-2xl font-bold">Game not found</h1>
                <p className="text-muted-foreground">This game may have been deleted.</p>
                <Button asChild variant="link" className="mt-4">
                    <Link href={`/games/${categorySlug}`}>Back to {categoryName}</Link>
                </Button>
            </div>
        </main>
      </div>
    );
  }

  const sortedPlayers = [...game.players].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'active' ? -1 : 1;
    }
    return game.category === 'Spades' ? b.score - a.score : a.score - b.score
  });

  const activePlayers = game.players.filter(p => p.status === 'active');

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-8">
            <Button variant="ghost" asChild className="mb-4">
                <Link href={`/games/${categorySlug}`}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to {categoryName}
                </Link>
            </Button>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">{categoryName} Game</CardTitle>
              <CardDescription>
                {game.category === 'Spades' ? `First to reach ${game.maxPoints} points wins.` : `A player is eliminated when they reach ${game.maxPoints} points.`} Game created on {new Date(game.createdAt).toLocaleDateString()}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {sortedPlayers.map((player, index) => {
                const isEliminated = player.status === 'eliminated';
                const isWinning = !isEliminated && index === 0;

                return (
                  <div key={player.name} className={cn(isEliminated && 'opacity-50')}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-lg flex items-center">
                        {isWinning && <Crown className="mr-2 h-5 w-5 text-yellow-500" />}
                        {isEliminated && <UserX className="mr-2 h-5 w-5 text-destructive" />}
                        {player.name}
                        {isEliminated && <span className="ml-2 text-sm font-normal text-destructive">(Eliminated)</span>}
                      </span>
                      <span className={cn("font-mono text-xl font-bold", isEliminated && "line-through")}>{player.score}</span>
                    </div>
                    <Progress value={(player.score / game.maxPoints) * 100} className="h-3" />
                  </div>
                )
              })}
            </CardContent>
          </Card>
          
          {game.status === 'ongoing' && (
            <AllScoresUpdater
                players={activePlayers}
                maxPoints={game.maxPoints}
                isSpades={game.category === 'Spades'}
                onScoreUpdate={handleScoreUpdate}
            />
          )}
        </div>
      </main>
      <AlertDialog open={!!winner && game.status === 'finished'}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-headline text-3xl">
                <div className="flex justify-center items-center mb-4">
                    <Trophy className="h-16 w-16 text-yellow-500"/>
                </div>
                Game Over!
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-lg">
              <span className="font-bold text-foreground">{winner?.name}</span> has won the game with a score of <span className="font-bold text-foreground">{winner?.score}</span>!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => router.push(`/games/${categorySlug}`)}>
              Back to Game List
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
