'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Game, GameCategory, GameResult } from '@/lib/types';
import { getResults, getGames } from '@/app/actions';
import { Loader2, Trophy, ArrowUpDown } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';

interface LeaderboardProps {
  category: GameCategory;
}

type PlayerStats = {
  playerName: string;
  wins: number;
  played: number;
  losses: number;
  winRatio: number;
};

type SortKey = 'wins' | 'losses' | 'winRatio';
type SortDirection = 'asc' | 'desc';

export function Leaderboard({ category }: LeaderboardProps) {
  const [stats, setStats] = useState<PlayerStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>('wins');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    async function fetchLeaderboard() {
      setIsLoading(true);
      try {
        const results: GameResult[] = await getResults(category);
        const allGames: Game[] = await getGames(category); // This now fetches all games
        
        const finishedGames = allGames.filter(g => g.status === 'finished');

        const playerWins = new Map<string, number>();
        results.forEach(result => {
          if (result.winnerName) {
            playerWins.set(result.winnerName, (playerWins.get(result.winnerName) || 0) + 1);
          }
        });

        const gamesPlayed = new Map<string, number>();
        allGames.forEach(game => {
          game.players.forEach(player => {
              gamesPlayed.set(player.name, (gamesPlayed.get(player.name) || 0) + 1);
          });
        });
        
        const aggregatedStats = Array.from(gamesPlayed.keys()).map(playerName => {
          const wins = playerWins.get(playerName) || 0;
          const played = gamesPlayed.get(playerName) || 0;
          
          const finishedGamesPlayed = finishedGames.filter(g => g.players.some(p => p.name === playerName)).length;
          const losses = finishedGamesPlayed - wins;

          return {
            playerName,
            wins,
            played,
            losses: losses < 0 ? 0 : losses,
            winRatio: played > 0 ? (wins / played) * 100 : 0,
          };
        });

        setStats(aggregatedStats);
      } catch (error) {
        console.error('Failed to generate leaderboard:', error);
        setStats([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchLeaderboard();
  }, [category]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  const sortedStats = [...stats].sort((a, b) => {
    if (a[sortKey] < b[sortKey]) {
      return sortDirection === 'asc' ? -1 : 1;
    }
    if (a[sortKey] > b[sortKey]) {
      return sortDirection === 'asc' ? 1 : -1;
    }
    return 0;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Trophy className="text-accent" />
          Leaderboard
        </CardTitle>
        <CardDescription>All players in {category}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : stats.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Player</TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort('wins')}>
                    Wins <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => handleSort('losses')}>
                    Losses <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleSort('winRatio')}>
                        Win Ratio <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedStats.map((player) => (
                <TableRow key={player.playerName}>
                  <TableCell className="font-medium">{player.playerName}</TableCell>
                  <TableCell className="text-center">{player.wins}</TableCell>
                  <TableCell className="text-center">{player.losses}</TableCell>
                  <TableCell className="text-right">{`${player.winRatio.toFixed(0)}%`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-center text-muted-foreground py-8">No game results yet. Complete a game to see the leaderboard.</p>
        )}
      </CardContent>
    </Card>
  );
}
