'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Game, GameCategory, Player } from '@/lib/types';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Trophy, Crown, ArrowLeft } from 'lucide-react';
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

export default function GamePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const categorySlug = params.category as string;
  const gameId = params.gameId as string;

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
  }, [user, gameId, categoryName]);

  const handleScoreUpdate = async (updates: ScoreUpdateData[]) => {
    if (!game) return;

    const updatedPlayers = game.players.map(player => {
      const updateTotal = updates.find(u => u.playerName === player.name);
      return updateTotal ? { ...player, score: player.score + updateTotal.points } : player;
    });

    const isSpades = game.category === 'Spades';
    let gameWinner: Player | undefined;
    const playersReachedMax = updatedPlayers.filter(p => p.score >= game.maxPoints);

    if (playersReachedMax.length > 0) {
        if (isSpades) {
            // In Spades, if at least one player reaches max points, the game ends.
            // The winner is the player with the highest score overall.
            gameWinner = [...updatedPlayers].sort((a, b) => b.score - a.score)[0];
        } else {
            // In other games, any player reaching max points is a loser.
            const losers = playersReachedMax;
            const nonLosers = updatedPlayers.filter(p => p.score < game.maxPoints);

            if (nonLosers.length === 1 && updatedPlayers.length > 1) {
                // If only one player is left, they are the winner.
                gameWinner = nonLosers[0];
            } else if (nonLosers.length === 0) {
                // If all players reached the max score in the same round, the one with the lowest score wins.
                gameWinner = [...losers].sort((a, b) => a.score - b.score)[0];
            } else {
                 // The game continues, but we might have multiple losers. The lowest score among non-losers is the current leader.
                 // This case does not declare a winner yet.
            }
        }
    }

    if (gameWinner) {
        const finalGame: Game = { ...game, players: updatedPlayers, status: 'finished' };
        setWinner(gameWinner);
        await updateGame(gameId, { status: 'finished', players: updatedPlayers });
        const newResults = finalGame.players.map(p => ({ playerName: p.name, score: p.score }));
        await addResults(game.category, newResults);
        setGame(finalGame);
    } else {
        const updatedGame: Game = { ...game, players: updatedPlayers };
        await updateGame(gameId, { players: updatedPlayers });
        setGame(updatedGame);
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

  const sortedPlayers = [...game.players].sort((a, b) => game.category === 'Spades' ? b.score - a.score : a.score - b.score);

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
                {game.category === 'Spades' ? `First to reach ${game.maxPoints} points wins.` : `First to reach ${game.maxPoints} points loses.`} Game created on {new Date(game.createdAt).toLocaleDateString()}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {sortedPlayers.map((player, index) => (
                <div key={player.name}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg flex items-center">
                      {index === 0 && <Crown className="mr-2 h-5 w-5 text-yellow-500" />}
                      {player.name}
                    </span>
                    <span className="font-mono text-xl font-bold">{player.score}</span>
                  </div>
                  <Progress value={(player.score / game.maxPoints) * 100} className="h-3" />
                </div>
              ))}
            </CardContent>
          </Card>
          
          {game.status === 'ongoing' && (
            <AllScoresUpdater
                players={game.players}
                maxPoints={game.maxPoints}
                isSpades={game.category === 'Spades'}
                onScoreUpdate={handleScoreUpdate}
            />
          )}
        </div>
      </main>
      <AlertDialog open={!!winner}>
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
