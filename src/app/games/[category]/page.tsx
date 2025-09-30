'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Loader2, PlusCircle, Gamepad2 } from 'lucide-react';
import type { Game, GameCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { CreateGameDialog } from '@/components/game/CreateGameDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Leaderboard } from '@/components/game/Leaderboard';
import { getGames } from '@/app/actions';
import { UserStats } from '@/components/game/UserStats';

export default function CategoryPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const categorySlug = params.category as string;
  
  const [games, setGames] = useState<Game[]>([]);
  const [isClient, setIsClient] = useState(false);

  const categoryName = useMemo(() => 
    categorySlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') as GameCategory,
    [categorySlug]
  );

  useEffect(() => {
    setIsClient(true);
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  const fetchGames = useCallback(async () => {
    if (isClient && user) {
        const fetchedGames = await getGames(categoryName);
        setGames(fetchedGames);
    }
  }, [isClient, user, categoryName]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const handleGameCreated = (newGame: Game) => {
    setGames(prev => [...prev, newGame]);
  };

  if (isLoading || !user || !isClient) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  const ongoingGames = games.filter(g => g.status === 'ongoing');

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-headline text-3xl font-bold">{categoryName}</h1>
              <p className="text-lg text-muted-foreground">Manage your games and view rankings.</p>
            </div>
            <CreateGameDialog category={categoryName} onGameCreated={handleGameCreated}>
              <Button size="lg">
                <PlusCircle className="mr-2 h-5 w-5" />
                Create New Game
              </Button>
            </CreateGameDialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                                <Gamepad2 />
                                Ongoing Games
                            </CardTitle>
                            </CardHeader>
                            <CardContent>
                            {ongoingGames.length > 0 ? (
                                <div className="space-y-4">
                                {ongoingGames.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(game => (
                                    <Link key={game.id} href={`/games/${categorySlug}/${game.id}`}>
                                    <div className="p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                                        <div className="flex justify-between items-center">
                                        <span className="font-semibold">Game vs {game.players.length} players</span>
                                        <span className="text-sm text-muted-foreground">
                                            {formatDistanceToNow(new Date(game.createdAt), { addSuffix: true })}
                                        </span>
                                        </div>
                                        <div className="text-sm text-muted-foreground mt-1">
                                        Max points: {game.maxPoints}
                                        </div>
                                    </div>
                                    </Link>
                                ))}
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground py-8">No ongoing games. Create one to get started!</p>
                            )}
                            </CardContent>
                        </Card>
                    </div>
                    <div className="md:col-span-1">
                        <UserStats category={categoryName} username={user.username} />
                    </div>
                </div>
            </div>
            <div className="lg:col-span-1">
               <Leaderboard category={categoryName} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
