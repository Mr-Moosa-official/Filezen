'use server';

/**
 * @fileOverview AI-powered intelligent file suggestion flow.
 *
 * This file defines a Genkit flow that suggests related or frequently accessed files and folders to the user.
 *
 * - `suggestFiles` -  A function that gets related or frequently accessed file suggestions.
 * - `IntelligentFileSuggestionInput` - The input type for the `suggestFiles` function.
 * - `IntelligentFileSuggestionOutput` - The output type for the `suggestFiles` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentFileSuggestionInputSchema = z.object({
  currentFiles: z
    .array(z.string())
    .describe('The list of files and folders currently visible to the user.'),
  userQuery: z
    .string()
    .optional()
    .describe('The user query to find the related files.'),
});

export type IntelligentFileSuggestionInput = z.infer<
  typeof IntelligentFileSuggestionInputSchema
>;

const IntelligentFileSuggestionOutputSchema = z.object({
  suggestedFiles: z
    .array(z.string())
    .describe('A list of suggested related or frequently accessed files and folders.'),
});

export type IntelligentFileSuggestionOutput = z.infer<
  typeof IntelligentFileSuggestionOutputSchema
>;

export async function suggestFiles(
  input: IntelligentFileSuggestionInput
): Promise<IntelligentFileSuggestionOutput> {
  return intelligentFileSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'intelligentFileSuggestionPrompt',
  input: {schema: IntelligentFileSuggestionInputSchema},
  output: {schema: IntelligentFileSuggestionOutputSchema},
  prompt: `You are a file suggestion assistant that suggests related or frequently accessed files and folders to the user, given their current context.

  Suggest files and folders that are related to the current files or the user's query.

  Current files: {{currentFiles}}
  User query: {{userQuery}}

  Ensure that the suggested files are relevant to the user's current context.
  Return only file names.
  Do not add explanations.
  `,
});

const intelligentFileSuggestionFlow = ai.defineFlow(
  {
    name: 'intelligentFileSuggestionFlow',
    inputSchema: IntelligentFileSuggestionInputSchema,
    outputSchema: IntelligentFileSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
