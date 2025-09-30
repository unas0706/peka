'use server';

import { connectToDatabase } from '@/lib/db';
import { Game, GameResult, StoredData, User } from '@/lib/types';
import { CollationOptions } from 'mongodb';

// In a real app, this would be a proper async hashing function.
// For this MVP, we simulate it with a simple transform.
const pseudoHash = (password: string) => {
  return password.split('').reverse().join('') + '-hashed';
};


// Database actions
const getCollection = async (name: keyof StoredData) => {
  const db = await connectToDatabase();
  return db.collection(name);
}

export async function findUser(username: string): Promise<User | null> {
  const users = await getCollection('users');
  // Strength 3 ensures case-sensitivity. Level 1 and 2 are case-insensitive.
  const collation: CollationOptions = { locale: 'en', strength: 3 };
  const userDoc = await users.findOne(
    { username: username },
    { 
      projection: { _id: 0, username: 1, passwordHash: 1 },
      collation: collation
    }
  );

  if (!userDoc) {
    return null;
  }
  
  return {
    username: userDoc.username,
    passwordHash: userDoc.passwordHash,
  };
}


export async function createUser(user: User): Promise<void> {
  const users = await getCollection('users');
  await users.insertOne(user);
}

export async function ensureUsersExist(usernames: string[]): Promise<void> {
  for (const username of usernames) {
    const existingUser = await findUser(username);
    if (!existingUser) {
      // Create a guest user with a default password
      await createUser({
        username,
        passwordHash: pseudoHash(`password`),
      });
    }
  }
}

export async function getGames(category: string): Promise<Game[]> {
  const games = await getCollection('games');
  // Fetch all games for a category to allow for stat calculation (played, losses etc)
  const gameList = await games.find({ category }).project({_id: 0}).toArray();
  return gameList as Game[];
}

export async function getUserGamesForCategory(category: string, username: string): Promise<Game[]> {
    const games = await getCollection('games');
    const userGames = await games.find({ 
        category, 
        'players.name': username 
    }).project({_id: 0}).toArray();
    return userGames as Game[];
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

export async function addResult(category: string, newResult: GameResult): Promise<void> {
  const results = await getCollection('results');
  await results.updateOne(
    { category },
    { $push: { results: newResult } },
    { upsert: true }
  );
}
