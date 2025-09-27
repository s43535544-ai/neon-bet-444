'use server';

/**
 * @fileOverview An AI-powered lucky tip generator for the Aviator game.
 *
 * - getLuckyTip - A function that generates a lucky tip for the Aviator game.
 * - LuckyTipInput - The input type for the getLuckyTip function.
 * - LuckyTipOutput - The return type for the getLuckyTip function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LuckyTipInputSchema = z.object({
  currentMultiplier: z
    .number()
    .describe('The current multiplier in the Aviator game.'),
  riskLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('The user selected risk level.'),
  averagePayout: z
    .number()
    .optional()
    .describe('The average payout for the user.'),
});
export type LuckyTipInput = z.infer<typeof LuckyTipInputSchema>;

const LuckyTipOutputSchema = z.object({
  suggestedCashOut: z
    .number()
    .describe(
      'The suggested cash-out multiplier, balancing potential reward with risk.'
    ),
  reasoning: z
    .string()
    .describe('The AI reasoning behind the suggested cash-out multiplier.'),
});
export type LuckyTipOutput = z.infer<typeof LuckyTipOutputSchema>;

export async function getLuckyTip(input: LuckyTipInput): Promise<LuckyTipOutput> {
  return luckyTipFlow(input);
}

const luckyTipPrompt = ai.definePrompt({
  name: 'luckyTipPrompt',
  input: {schema: LuckyTipInputSchema},
  output: {schema: LuckyTipOutputSchema},
  prompt: `You are an AI assistant designed to provide lucky tips for the Aviator game. The goal is to suggest an optimal cash-out multiplier based on the current game state and risk level of the user.

  The current multiplier is {{currentMultiplier}}. The user has selected a {{riskLevel}} risk level.

  Here's how to provide a lucky tip:

  1.  Analyze the current multiplier and the risk level.
  2.  Consider the user's risk level:
  *   Low: Suggest a conservative cash-out multiplier, prioritizing safety.
  *   Medium: Suggest a balanced cash-out multiplier.
  *   High: Suggest a higher cash-out multiplier, but acknowledge the increased risk.
  3.  Provide a suggestedCashOut multiplier and reasoning for the suggestion.

  Given these considerations, provide the lucky tip:
  `,
});

const luckyTipFlow = ai.defineFlow(
  {
    name: 'luckyTipFlow',
    inputSchema: LuckyTipInputSchema,
    outputSchema: LuckyTipOutputSchema,
  },
  async input => {
    const {output} = await luckyTipPrompt(input);
    return output!;
  }
);
