
'use client';

import { getAssignmentById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import type { Assignment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

type Props = {
  params: { id: string };
};

const FeedbackPageSkeleton = () => (
    <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-9 w-44 mb-6" />
        <div className="max-w-4xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-12 w-24" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-7 w-48" />
                </CardHeader>
                <CardContent className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </CardContent>
            </Card>
        </div>
    </div>
);

export default function FeedbackPage({ params }: Props) {
  const { id } = React.use(params);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
        setLoading(true);
        const data = await getAssignmentById(id);
        if (data && data.status === 'Graded') {
            setAssignment(data);
        } else {
            // Data not found or feedback not available yet
            setAssignment(null);
        }
        setLoading(false);
    }
    loadData();
  }, [id]);

  if (loading) {
    return <FeedbackPageSkeleton />;
  }

  if (!assignment) {
    // This will render the not-found UI if assignment is null after loading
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
