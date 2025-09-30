export type User = {
  username: string;
  passwordHash: string;
};

export type Player = {
  name: string;
  score: number;
};

export type Game = {
  id: string;
  category: string;
  maxPoints: number;
  players: Player[];
  createdAt: string;
  status: 'ongoing' | 'finished';
};

export type GameResult = {
  playerName: string;
  score: number;
};

export type StoredData = {
  users: User[];
  games: Game[];
  results: Record<string, GameResult[]>;
};

export type GameCategory = 'Least Count' | 'Sequence' | 'Spades';
