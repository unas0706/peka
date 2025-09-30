'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Game, Player } from '@/lib/types';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Trophy, Crown, ArrowLeft } from 'lucide-react';
import { ScoreUpdater } from '@/components/game/ScoreUpdater';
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

export default function GamePage() {
  const { user, isLoading: authLoading, getStoredData, setStoredData } = useAuth();
  const router = useRouter();
  const params = useParams();
  const categorySlug = params.category as string;
  const gameId = params.gameId as string;

  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [winner, setWinner] = useState<Player | null>(null);

  const categoryName = categorySlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const data = getStoredData();
      const foundGame = data.games.find(g => g.id === gameId);
      if (foundGame) {
        setGame(foundGame);
        if (foundGame.status === 'finished') {
          const gameWinner = foundGame.players.find(p => p.score >= foundGame.maxPoints);
          setWinner(gameWinner || null);
        }
      }
      setIsLoading(false);
    }
  }, [user, gameId, getStoredData]);

  const handleScoreUpdate = (playerName: string, newScore: number) => {
    if (!game) return;

    const updatedPlayers = game.players.map(p =>
      p.name === playerName ? { ...p, score: newScore } : p
    );
    
    let updatedGame: Game = { ...game, players: updatedPlayers };

    if (newScore >= game.maxPoints) {
      updatedGame.status = 'finished';
      setWinner(updatedGame.players.find(p => p.name === playerName) || null);
      
      const data = getStoredData();
      const newResults = updatedGame.players.map(p => ({ playerName: p.name, score: p.score }));
      const categoryResults = data.results[game.category] || [];
      
      const updatedResults = {
        ...data.results,
        [game.category]: [...categoryResults, ...newResults]
      };
      
      const updatedGames = data.games.map(g => g.id === gameId ? updatedGame : g);
      setStoredData({ ...data, games: updatedGames, results: updatedResults });
      setGame(updatedGame);
    } else {
        const data = getStoredData();
        const updatedGames = data.games.map(g => g.id === gameId ? updatedGame : g);
        setStoredData({ ...data, games: updatedGames });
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

  const sortedPlayers = [...game.players].sort((a, b) => b.score - a.score);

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
                First to reach {game.maxPoints} points wins. Game created on {new Date(game.createdAt).toLocaleDateString()}.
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
            <Card className="mt-8">
                <CardHeader>
                <CardTitle className="font-headline text-2xl">Update Scores</CardTitle>
                <CardDescription>Add points for each player.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {game.players.map(player => (
                    <ScoreUpdater
                    key={player.name}
                    player={player}
                    maxPoints={game.maxPoints}
                    onScoreUpdate={handleScoreUpdate}
                    />
                ))}
                </CardContent>
            </Card>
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
