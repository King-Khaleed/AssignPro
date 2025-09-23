// A Genkit flow for AI plagiarism checking.

'use server';

/**
 * @fileOverview An AI plagiarism checker flow.
 *
 * - aiPlagiarismCheck - A function that checks for plagiarism in a given text.
 * - AIPlagiarismCheckInput - The input type for the aiPlagiarismCheck function.
 * - AIPlagiarismCheckOutput - The return type for the aiPlagiarismCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPlagiarismCheckInputSchema = z.object({
  text: z.string().describe('The text to check for plagiarism.'),
});
export type AIPlagiarismCheckInput = z.infer<typeof AIPlagiarismCheckInputSchema>;

const AIPlagiarismCheckOutputSchema = z.object({
  report: z.string().describe('The plagiarism assessment report.'),
  score: z.number().describe('The plagiarism score (0-100).'),
});
export type AIPlagiarismCheckOutput = z.infer<typeof AIPlagiarismCheckOutputSchema>;

export async function aiPlagiarismCheck(input: AIPlagiarismCheckInput): Promise<AIPlagiarismCheckOutput> {
  return aiPlagiarismCheckFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPlagiarismCheckPrompt',
  input: {schema: AIPlagiarismCheckInputSchema},
  output: {schema: AIPlagiarismCheckOutputSchema},
  prompt: `You are an AI plagiarism checker. Analyze the following text and provide an assessment report and a plagiarism score (0-100).

Text: {{{text}}}`,
});

const aiPlagiarismCheckFlow = ai.defineFlow(
  {
    name: 'aiPlagiarismCheckFlow',
    inputSchema: AIPlagiarismCheckInputSchema,
    outputSchema: AIPlagiarismCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
