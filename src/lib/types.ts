import { ObjectId } from "mongodb";

export type User = {
  username: string;
  passwordHash: string;
};

export type Player = {
  name: string;
  score: number;
  status: 'active' | 'eliminated';
};

export type Game = {
  id: string;
  category: GameCategory;
  maxPoints: number;
  players: Player[];
  createdAt: string;
  status: 'ongoing' | 'finished';
};

export type GameResult = {
  playerName: string;
  score: number;
};

// This type is no longer a single object, but represents collections in the DB
export type StoredData = {
  users: User[];
  games: Game[];
  results: { category: GameCategory, results: GameResult[] }[];
};

export type GameCategory = 'Least Count' | 'Sequence' | 'Spades';
