'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { GameCategory, GameResult } from '@/lib/types';
import { getResults } from '@/app/actions';
import { Loader2, Trophy } from 'lucide-react';
import { MarkdownTable } from './MarkdownTable';

interface LeaderboardProps {
  category: GameCategory;
}

// Helper function to generate markdown table
const toMarkdownTable = (headers: string[], data: (string | number)[][]): string => {
  const headerRow = `| ${headers.join(' | ')} |`;
  const separator = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = data.map(row => `| ${row.join(' | ')} |`).join('\n');
  return [headerRow, separator, body].join('\n');
}

export function Leaderboard({ category }: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true);
      try {
        const results: GameResult[] = await getResults(category);
        
        if (results.length > 0) {
          // Aggregate wins using a Map for safer key handling
          const playerWins = new Map<string, number>();
          results.forEach(result => {
            if (result.winnerName) {
              playerWins.set(result.winnerName, (playerWins.get(result.winnerName) || 0) + 1);
            }
          });
          
          const aggregatedResults = Array.from(playerWins.entries()).map(([playerName, wins]) => ({
            playerName,
            wins
          }));

          // Sort players by wins in descending order
          const sortedPlayers = aggregatedResults.sort((a, b) => b.wins - a.wins);

          // Take top 3
          const top3 = sortedPlayers.slice(0, 3);
          
          // Format into markdown table
          const tableData = top3.map((player, index) => [index + 1, player.playerName, player.wins]);
          const markdown = toMarkdownTable(['Rank', 'Player', 'Wins'], tableData);
          
          setLeaderboard(markdown);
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
  }, [category]);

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
