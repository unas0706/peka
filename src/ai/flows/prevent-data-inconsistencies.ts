'use server';

/**
 * @fileOverview An AI agent to prevent data inconsistencies and overflows when entering player scores.
 *
 * - preventDataInconsistencies - A function that validates player score inputs.
 * - PreventDataInconsistenciesInput - The input type for the preventDataInconsistencies function.
 * - PreventDataInconsistenciesOutput - The return type for the preventDataInconsistencies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PreventDataInconsistenciesInputSchema = z.object({
  playerName: z.string().describe('The name of the player.'),
  previousScore: z.number().describe('The player\'s previous score.'),
  newPoints: z.number().describe('The points the player is attempting to add.'),
  maxPoints: z.number().describe('The maximum possible points for the game.'),
});
export type PreventDataInconsistenciesInput = z.infer<typeof PreventDataInconsistenciesInputSchema>;

const PreventDataInconsistenciesOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the new points are valid or not.'),
  correctedPoints: z.number().describe('The corrected points if the new points are invalid, otherwise the same as newPoints.'),
  reason: z.string().optional().describe('The reason why the new points are invalid.'),
});
export type PreventDataInconsistenciesOutput = z.infer<typeof PreventDataInconsistenciesOutputSchema>;

export async function preventDataInconsistencies(
  input: PreventDataInconsistenciesInput
): Promise<PreventDataInconsistenciesOutput> {
  return preventDataInconsistenciesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'preventDataInconsistenciesPrompt',
  input: {schema: PreventDataInconsistenciesInputSchema},
  output: {schema: PreventDataInconsistenciesOutputSchema},
  prompt: `You are an AI data validator for a game scoring application. Your job is to determine if a player's new points are valid, given their previous score and the game's maximum points.

Player Name: {{{playerName}}}
Previous Score: {{{previousScore}}}
New Points: {{{newPoints}}}
Maximum Points: {{{maxPoints}}}

Determine if the new points are valid, considering potential overflows (total score exceeding maximum points) and inconsistencies (e.g., negative scores when not allowed). If the points are invalid, correct them to be within the valid range and provide a reason.  If valid, the corrected points should be the same as the new points.

Return a JSON object with the following format:
{
  "isValid": true or false,
  "correctedPoints": the corrected points (same as newPoints if valid),
  "reason": "optional reason if the points are invalid"
}`,
});

const preventDataInconsistenciesFlow = ai.defineFlow(
  {
    name: 'preventDataInconsistenciesFlow',
    inputSchema: PreventDataInconsistenciesInputSchema,
    outputSchema: PreventDataInconsistenciesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
