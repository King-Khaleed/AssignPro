'use client';

import { useState } from 'react';
import { handlePlagiarismCheck } from '@/lib/actions';
import type { AIPlagiarismCheckOutput } from '@/ai/flows/ai-plagiarism-check';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Bot, Loader2, FileCheck2, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function PlagiarismChecker() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<AIPlagiarismCheckOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const onCheck = async () => {
    setIsLoading(true);
    setResult(null);
    const response = await handlePlagiarismCheck({ text });
    setIsLoading(false);

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    } else if (response.data) {
      setResult(response.data);
       toast({
        title: 'Plagiarism Check Complete',
        description: `Score: ${response.data.score}%`,
      });
    }
  };

  const getScoreColor = (score: number) => {
    if (score > 50) return 'text-red-500';
    if (score > 20) return 'text-yellow-500';
    return 'text-green-500';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-6 w-6" />
          <span className='font-headline'>AI Plagiarism Checker</span>
        </CardTitle>
        <CardDescription>
          Paste your assignment text below to check for potential plagiarism before submitting.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Enter your assignment text here... (min 50 characters)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          disabled={isLoading}
        />
        <Button onClick={onCheck} disabled={isLoading || text.length < 50} className="w-full sm:w-auto">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Checking...
            </>
          ) : (
            'Check for Plagiarism'
          )}
        </Button>

        {isLoading && <Progress value={undefined} className="mt-4 animate-pulse" />}

        {result && (
          <Card className="mt-4 bg-secondary/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-headline">
                    <FileCheck2 className="h-5 w-5"/>
                    Plagiarism Report
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                    <p className="text-sm font-medium">Plagiarism Score</p>
                    <p className={`text-2xl font-bold ${getScoreColor(result.score)}`}>{result.score}%</p>
                </div>
                <Progress value={result.score} />
                 <p className={`text-xs mt-1 ${getScoreColor(result.score)}`}>
                    {result.score > 50 ? 'High risk' : result.score > 20 ? 'Medium risk' : 'Low risk'}
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Assessment</h4>
                <div className="prose prose-sm max-w-none text-muted-foreground p-4 bg-background rounded-md border">
                    <p>{result.report}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-md border border-yellow-200 bg-yellow-50 p-3 text-yellow-900">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <p className="text-xs">
                    This is an AI-generated report and should be used as a guide only. It is not a guarantee of your final grade or a definitive assessment of academic integrity. Always cite your sources properly.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
