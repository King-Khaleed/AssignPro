'use client';

import { getAssignmentById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

type Props = {
  params: { id: string };
};

export default function FeedbackPage({ params }: Props) {
  const { id } = params;
  const assignment = useMemo(() => getAssignmentById(id), [id]);

  if (!assignment || assignment.status !== 'Graded') {
    // Or show a message that feedback is not available yet
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>

      <div className="max-w-4xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">{assignment.title}</CardTitle>
            <CardDescription>{(assignment.course as {name: string})?.name}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-2">
              <p className="text-sm text-muted-foreground">Grade:</p>
              <p className="text-4xl font-bold text-primary">{assignment.grade}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <MessageSquare className="h-6 w-6"/>
                    Lecturer Feedback
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="prose prose-blue max-w-none dark:prose-invert">
                    <p>{assignment.feedback}</p>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
