// src/ai/flows/generate-leaderboard.ts
'use server';

/**
 * @fileOverview Generates a leaderboard for a specific game category based on locally stored game results.
 *
 * - generateLeaderboard - A function that generates the leaderboard.
 * - GenerateLeaderboardInput - The input type for the generateLeaderboard function.
 * - GenerateLeaderboardOutput - The return type for the generateLeaderboard function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLeaderboardInputSchema = z.object({
  category: z.string().describe('The game category (e.g., Least Count, Sequence, Spades).'),
  gameResults: z.array(z.object({
    playerName: z.string().describe('The name of the player.'),
    score: z.number().describe('The player\'s score in the game.'),
  })).describe('An array of game results, each containing the player name and score.'),
});
export type GenerateLeaderboardInput = z.infer<typeof GenerateLeaderboardInputSchema>;

const GenerateLeaderboardOutputSchema = z.string().describe('A formatted leaderboard string with player rankings.');
export type GenerateLeaderboardOutput = z.infer<typeof GenerateLeaderboardOutputSchema>;

export async function generateLeaderboard(input: GenerateLeaderboardInput): Promise<GenerateLeaderboardOutput> {
  return generateLeaderboardFlow(input);
}

const generateLeaderboardPrompt = ai.definePrompt({
  name: 'generateLeaderboardPrompt',
  input: {schema: GenerateLeaderboardInputSchema},
  output: {schema: GenerateLeaderboardOutputSchema},
  prompt: `You are an AI assistant that generates leaderboards for different game categories based on game results. The game "Spades" is won by the highest score, while other games are won by the lowest score.

  Given the following game category: {{category}}
  And the following game results:
  {{#each gameResults}}
  - Player: {{playerName}}, Score: {{score}}
  {{/each}}

  Generate a leaderboard that ranks players based on their scores, considering the winning condition for the category. Only include the top 3 players in the leaderboard.
  Format the leaderboard as a markdown table with the columns "Rank", "Player", and "Score".
`,
});

const generateLeaderboardFlow = ai.defineFlow(
  {
    name: 'generateLeaderboardFlow',
    inputSchema: GenerateLeaderboardInputSchema,
    outputSchema: GenerateLeaderboardOutputSchema,
  },
  async input => {
    const {output} = await generateLeaderboardPrompt(input);
    return output!;
  }
);
