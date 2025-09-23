'use client';

import { getAssignmentById, submissions as allSubmissions } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Check, Download, Edit, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

type Props = {
  params: { id: string };
};

const statusStyles = {
  'Graded': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  'Awaiting Grading': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
};

export default function SubmissionsPage({ params }: Props) {
  const [loading, setLoading] = useState(true);
  const assignment = useMemo(() => getAssignmentById(params.id), [params.id]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500); // Simulate loading
    return () => clearTimeout(timer);
  }, []);
  
  if (!assignment) {
    notFound();
  }

  const assignmentSubmissions = allSubmissions.filter((s) => s.assignmentId === params.id);
  
  const SkeletonRow = () => (
    <TableRow>
      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
      <TableCell><Skeleton className="h-6 w-28" /></TableCell>
      <TableCell><Skeleton className="h-5 w-10" /></TableCell>
      <TableCell className="text-right"><Skeleton className="h-9 w-24 ml-auto" /></TableCell>
    </TableRow>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/lecturer">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lecturer Dashboard
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">{assignment.title}</h1>
          <p className="text-muted-foreground">Submissions for {assignment.course}</p>
        </div>
        <Button disabled={assignmentSubmissions.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Download All
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Submitted Assignments</CardTitle>
          <CardDescription>
            {assignmentSubmissions.length} student(s) have submitted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <>
                  <SkeletonRow />
                  <SkeletonRow />
                </>
              ) : assignmentSubmissions.length > 0 ? (
                assignmentSubmissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.studentName}</TableCell>
                    <TableCell>{submission.studentId}</TableCell>
                    <TableCell>{new Date(submission.submissionDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("text-xs", statusStyles[submission.status])}>
                        {submission.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{submission.grade || 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">
                        {submission.status === 'Graded' ? <Edit className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}
                        {submission.status === 'Graded' ? 'Edit Grade' : 'Grade'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center">
                       <div className="flex flex-col items-center justify-center h-full">
                            <AlertCircle className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <h3 className="text-lg font-semibold">No submissions yet</h3>
                            <p className="text-muted-foreground">Check back after the due date to see student submissions.</p>
                       </div>
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
