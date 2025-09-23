'use client';

import { getAssignmentById, submissions } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Check, Download, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';


type Props = {
  params: { id: string };
};

const statusStyles = {
  'Graded': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  'Awaiting Grading': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
};

export default function SubmissionsPage({ params }: Props) {
  const assignment = useMemo(() => getAssignmentById(params.id), [params.id]);
  
  if (!assignment) {
    notFound();
  }

  const assignmentSubmissions = submissions.filter((s) => s.assignmentId === params.id);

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
        <Button>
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
              {assignmentSubmissions.length > 0 ? (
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
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No submissions yet.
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
