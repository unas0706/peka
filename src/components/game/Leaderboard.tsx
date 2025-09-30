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
          // Aggregate scores
          const playerScores: { [key: string]: number[] } = {};
          results.forEach(r => {
            if (!playerScores[r.playerName]) {
              playerScores[r.playerName] = [];
            }
            playerScores[r.playerName].push(r.score);
          });
          
          const aggregatedResults = Object.entries(playerScores).map(([playerName, scores]) => ({
            playerName,
            // For this simple leaderboard, we'll just average the scores.
            // A real app might have more complex logic.
            score: scores.reduce((a, b) => a + b, 0) / scores.length
          }));

          // Sort players
          const isSpades = category === 'Spades';
          const sortedPlayers = aggregatedResults.sort((a, b) => {
            return isSpades ? b.score - a.score : a.score - b.score;
          });

          // Take top 3
          const top3 = sortedPlayers.slice(0, 3);
          
          // Format into markdown table
          const tableData = top3.map((player, index) => [index + 1, player.playerName, Math.round(player.score)]);
          const markdown = toMarkdownTable(['Rank', 'Player', 'Score'], tableData);
          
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
