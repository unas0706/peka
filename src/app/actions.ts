'use server';

import {
  generateLeaderboard,
  GenerateLeaderboardInput,
} from '@/ai/flows/generate-leaderboard';
import {
  preventDataInconsistencies,
  PreventDataInconsistenciesInput,
} from '@/ai/flows/prevent-data-inconsistencies';
import { connectToDatabase } from '@/lib/db';
import { Game, GameResult, StoredData, User } from '@/lib/types';

export async function generateLeaderboardAction(
  input: GenerateLeaderboardInput
) {
  return await generateLeaderboard(input);
}

export async function preventDataInconsistenciesAction(
  input: PreventDataInconsistenciesInput
) {
  return await preventDataInconsistencies(input);
}


// Database actions
const getCollection = async (name: keyof StoredData) => {
  const db = await connectToDatabase();
  return db.collection(name);
}

export async function findUser(username: string): Promise<User | null> {
  const users = await getCollection('users');
  const user = await users.findOne({ username });
  if (!user) return null;
  const { _id, ...userWithoutId } = user;
  return userWithoutId as User;
}

export async function createUser(user: User): Promise<void> {
  const users = await getCollection('users');
  await users.insertOne(user);
}

export async function getGames(category: string): Promise<Game[]> {
  const games = await getCollection('games');
  const gameList = await games.find({ category, status: 'ongoing' }).toArray();
  return gameList.map(g => {
    const { _id, ...game } = g;
    return game as Game;
  });
}

export async function getGame(gameId: string): Promise<Game | null> {
    const games = await getCollection('games');
    const game = await games.findOne({ id: gameId });
    if (!game) return null;
    const { _id, ...gameWithoutId } = game;
    return gameWithoutId as Game;
}

export async function createGame(game: Game): Promise<void> {
  const games = await getCollection('games');
  await games.insertOne(game);
}

export async function updateGame(gameId: string, updatedGame: Game): Promise<void> {
    const games = await getCollection('games');
    const { _id, ...gameToUpdate } = updatedGame as any;
    await games.updateOne({ id: gameId }, { $set: gameToUpdate });
}


export async function getResults(category: string): Promise<GameResult[]> {
  const results = await getCollection('results');
  const categoryResults = await results.findOne({ category });
  return categoryResults ? categoryResults.results : [];
}

export async function addResults(category: string, newResults: GameResult[]): Promise<void> {
  const results = await getCollection('results');
  await results.updateOne(
    { category },
    { $push: { results: { $each: newResults } } },
    { upsert: true }
  );
}
