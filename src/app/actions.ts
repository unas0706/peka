'use server';

import {
  generateLeaderboard,
  GenerateLeaderboardInput,
} from '@/ai/flows/generate-leaderboard';
import {
  preventDataInconsistencies,
  PreventDataInconsistenciesInput,
} from '@/ai/flows/prevent-data-inconsistencies';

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
