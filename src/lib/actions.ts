'use server';

import { aiPlagiarismCheck, AIPlagiarismCheckOutput } from '@/ai/flows/ai-plagiarism-check';
import { supabase } from './supabase';
import { z } from 'zod';

const plagiarismSchema = z.object({
  text: z.string().min(50, 'Text must be at least 50 characters to be checked for plagiarism.'),
});

type PlagiarismCheckResult = {
  data?: AIPlagiarismCheckOutput;
  error?: string;
}

export async function handlePlagiarismCheck(input: { text: string }): Promise<PlagiarismCheckResult> {
  const validatedFields = plagiarismSchema.safeParse(input);

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.text?.join(', '),
    };
  }
  
  try {
    const result = await aiPlagiarismCheck({ text: validatedFields.data.text });
    return { data: result };
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while checking for plagiarism. Please try again later.' };
  }
}

export async function getSignedUrlForFile(filePath: string): Promise<{ data: { signedUrl: string } | null; error: string | null; }> {
    const { data, error } = await supabase.storage
        .from('submissions')
        .createSignedUrl(filePath, 300); // URL is valid for 5 minutes

    if (error) {
        console.error('Error creating signed URL:', error.message);
        return { data: null, error: 'Could not create a secure download link.' };
    }

    return { data, error: null };
}
