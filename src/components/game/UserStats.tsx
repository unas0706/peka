'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getUserGamesForCategory } from '@/app/actions';
import { GameCategory } from '@/lib/types';
import { Loader2, Swords, Trophy, History } from 'lucide-react';

interface UserStatsProps {
  category: GameCategory;
  username: string;
}

export function UserStats({ category, username }: UserStatsProps) {
  const [gamesPlayed, setGamesPlayed] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      setIsLoading(true);
      try {
        const games = await getUserGamesForCategory(category, username);
        setGamesPlayed(games.length);
      } catch (error) {
        console.error('Failed to fetch user stats:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, [category, username]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <History />
          Your Stats
        </CardTitle>
        <CardDescription>Your performance in {category}.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Games Played</span>
                    <span className="font-bold text-2xl">{gamesPlayed}</span>
                </div>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
