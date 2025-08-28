'use server';

/**
 * @fileOverview An AI agent that recommends relevant articles based on the user's academic interests and current facultad events.
 *
 * - recommendArticles - A function that handles the article recommendation process.
 * - RecommendArticlesInput - The input type for the recommendArticles function.
 * - RecommendArticlesOutput - The return type for the recommendArticles function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendArticlesInputSchema = z.object({
  academicInterests: z
    .string()
    .describe('The academic interests of the user, comma separated.'),
  currentEvents: z
    .string()
    .describe('The current events happening in the facultad, comma separated.'),
});
export type RecommendArticlesInput = z.infer<typeof RecommendArticlesInputSchema>;

const RecommendArticlesOutputSchema = z.object({
  recommendedArticles: z
    .string()
    .describe('A list of recommended articles based on the user input.'),
});
export type RecommendArticlesOutput = z.infer<typeof RecommendArticlesOutputSchema>;

export async function recommendArticles(input: RecommendArticlesInput): Promise<RecommendArticlesOutput> {
  return recommendArticlesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendArticlesPrompt',
  input: {schema: RecommendArticlesInputSchema},
  output: {schema: RecommendArticlesOutputSchema},
  prompt: `You are an AI assistant designed to recommend relevant articles and events to students based on their academic interests and current facultad events.

  Academic Interests: {{{academicInterests}}}
  Current Facultad Events: {{{currentEvents}}}

  Please provide a list of recommended articles and events that would be most relevant to the student. Return the recommendations as a comma-separated string.
  `,
});

const recommendArticlesFlow = ai.defineFlow(
  {
    name: 'recommendArticlesFlow',
    inputSchema: RecommendArticlesInputSchema,
    outputSchema: RecommendArticlesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
