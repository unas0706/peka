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
import { WithId } from 'mongodb';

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
  // Use a case-insensitive query and ensure projection excludes the _id
  const user = await users.findOne(
    { username: { $regex: new RegExp(`^${username}$`, 'i') } },
  );
  if (!user) return null;
  // Convert _id to string and remove passwordHash for security
  const { _id, passwordHash, ...userWithoutId } = user;
  return { username: user.username, passwordHash: user.passwordHash };
}

export async function createUser(user: User): Promise<void> {
  const users = await getCollection('users');
  await users.insertOne(user);
}

export async function getGames(category: string): Promise<Game[]> {
  const games = await getCollection('games');
  const gameList = await games.find({ category, status: 'ongoing' }).project({_id: 0}).toArray();
  return gameList as Game[];
}

export async function getGame(gameId: string): Promise<Game | null> {
    const games = await getCollection('games');
    const game = await games.findOne({ id: gameId }, { projection: { _id: 0 } });
    return game as Game | null;
}

export async function createGame(game: Game): Promise<void> {
  const games = await getCollection('games');
  await games.insertOne(game);
}

export async function updateGame(gameId: string, updatedGame: Partial<Game>): Promise<void> {
    const games = await getCollection('games');
    const { id, ...updateData } = updatedGame; // Exclude 'id' from the update payload
    await games.updateOne({ id: gameId }, { $set: updateData });
}


export async function getResults(category: string): Promise<GameResult[]> {
  const results = await getCollection('results');
  const categoryResultsDoc = await results.findOne({ category });
  return categoryResultsDoc ? categoryResultsDoc.results : [];
}

export async function addResults(category: string, newResults: GameResult[]): Promise<void> {
  const results = await getCollection('results');
  await results.updateOne(
    { category },
    { $push: { results: { $each: newResults } } },
    { upsert: true }
  );
}
