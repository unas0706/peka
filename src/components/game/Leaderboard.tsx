'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import type { GameCategory, GameResult } from '@/lib/types';
import { generateLeaderboardAction } from '@/app/actions';
import { Loader2, Trophy } from 'lucide-react';
import { MarkdownTable } from './MarkdownTable';

interface LeaderboardProps {
  category: GameCategory;
}

export function Leaderboard({ category }: LeaderboardProps) {
  const { getStoredData } = useAuth();
  const [leaderboard, setLeaderboard] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true);
      try {
        const storedData = getStoredData();
        const results: GameResult[] = storedData.results?.[category] || [];
        
        if (results.length > 0) {
          const generatedLeaderboard = await generateLeaderboardAction({
            category,
            gameResults: results,
          });
          setLeaderboard(generatedLeaderboard);
        } else {
          setLeaderboard(null);
        }
      } catch (error) {
        console.error('Failed to generate leaderboard:', error);
        setLeaderboard(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchLeaderboard();
  }, [category, getStoredData]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Trophy className="text-accent" />
          Leaderboard
        </CardTitle>
        <CardDescription>Top 3 players in {category}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : leaderboard ? (
            <MarkdownTable markdown={leaderboard} />
        ) : (
          <p className="text-center text-muted-foreground py-8">No game results yet. Complete a game to see the leaderboard.</p>
        )}
      </CardContent>
    </Card>
  );
}
