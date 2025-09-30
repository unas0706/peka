'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Game, GameCategory, GameResult } from '@/lib/types';
import { getResults, getGames } from '@/app/actions';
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
        const allGames: Game[] = await getGames(category);
        
        if (results.length > 0) {
          // Aggregate wins
          const playerWins = new Map<string, number>();
          results.forEach(result => {
            if (result.winnerName) {
              playerWins.set(result.winnerName, (playerWins.get(result.winnerName) || 0) + 1);
            }
          });

          // Aggregate games played
          const gamesPlayed = new Map<string, number>();
          allGames.forEach(game => {
            game.players.forEach(player => {
                gamesPlayed.set(player.name, (gamesPlayed.get(player.name) || 0) + 1);
            });
          });
          
          const aggregatedStats = Array.from(gamesPlayed.keys()).map(playerName => ({
            playerName,
            wins: playerWins.get(playerName) || 0,
            played: gamesPlayed.get(playerName) || 0,
          }));

          // Calculate win ratio and sort players
          const sortedPlayers = aggregatedStats
            .map(player => ({
                ...player,
                winRatio: player.played > 0 ? (player.wins / player.played) * 100 : 0
            }))
            .sort((a, b) => b.wins - a.wins); // Sort by wins descending

          // Take top 3
          const top3 = sortedPlayers.slice(0, 3);
          
          // Format into markdown table
          const tableData = top3.map((player, index) => [
            index + 1, 
            player.playerName, 
            player.wins,
            `${player.winRatio.toFixed(0)}%`
          ]);
          const markdown = toMarkdownTable(['Rank', 'Player', 'Wins', 'Win Ratio'], tableData);
          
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
