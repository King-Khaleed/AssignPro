

'use client';

import { getAssignmentById, getSubmissionsForAssignment, gradeSubmission } from '@/lib/data';
import type { Assignment, Submission } from '@/lib/types';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Check, Download, Edit, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import React, { useState, useEffect, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth.tsx';
import { getSignedUrl } from '@/lib/actions';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

type Props = {
  params: { id: string };
};

const statusStyles: { [key: string]: string } = {
  'graded': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  'submitted': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
};

function GradeSubmissionDialog({ submission, onGrade }: { submission: Submission, onGrade: () => void }) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [grade, setGrade] = useState<string>(submission.grade?.toString() || '');
    const [feedback, setFeedback] = useState<string>(submission.feedback || '');
    const [isGrading, setIsGrading] = useState(false);
    
    const handleGrade = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: "Authentication error" });
            return;
        }
        if (!grade || parseInt(grade) < 0 || parseInt(grade) > 100) {
            toast({ variant: 'destructive', title: "Invalid grade", description: "Grade must be between 0 and 100." });
            return;
        }
        
        setIsGrading(true);
        const { error } = await gradeSubmission({
            submissionId: submission.id,
            grade: parseInt(grade),
            feedback: feedback,
            lecturerId: user.id
        });
        setIsGrading(false);
        
        if (error) {
            toast({ variant: 'destructive', title: "Grading failed", description: error.message });
        } else {
            toast({ title: "Submission graded successfully!" });
            onGrade(); // Callback to refresh data
        }
    };

    const studentName = "this student";

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    {submission.status === 'graded' ? <Edit className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}
                    {submission.status === 'graded' ? 'Edit Grade' : 'Grade'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Grade Submission</DialogTitle>
                    <DialogDescription>
                        Provide a grade and feedback for {studentName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="grade" className="text-right">Grade (0-100)</Label>
                        <Input id="grade" type="number" value={grade} onChange={(e) => setGrade(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="feedback" className="text-right">Feedback</Label>
                        <Textarea id="feedback" value={feedback} onChange={(e) => setFeedback(e.target.value)} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleGrade} disabled={isGrading}>
                        {isGrading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Submit Grade
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function DownloadButton({ submission }: { submission: Submission }) {
    const {toast} = useToast();
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
        if (!submission.file_url) return;
        setIsDownloading(true);

        const { signedUrl, error } = await getSignedUrl(submission.file_url);

        if (error || !signedUrl) {
            toast({ variant: 'destructive', title: 'Download failed', description: 'Could not create a secure download link.'});
            setIsDownloading(false);
            return;
        }

        try {
            // Using window.open is a simple way to trigger download
            window.open(signedUrl, '_blank');
        } catch (e) {
            toast({ variant: 'destructive', title: 'Download failed', description: 'Could not open download link.'});
        } finally {
            setIsDownloading(false);
        }
    }

    if (!submission.file_url) {
        return (
            <Button variant="ghost" size="icon" disabled>
                <Download className="h-4 w-4 text-muted-foreground" />
            </Button>
        )
    }

    return (
        <Button variant="ghost" size="icon" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        </Button>
    );
}

export default function SubmissionsPage({ params }: Props) {
  const { id } = React.use(params);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<Submission[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [assignmentData, submissionsData] = await Promise.all([
      getAssignmentById(id),
      getSubmissionsForAssignment(id)
    ]);
    
    setAssignment(assignmentData);
    setAssignmentSubmissions(submissionsData);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  
  const handleDownloadAll = async () => {
    if (!assignment || assignmentSubmissions.length === 0) return;
    setIsDownloading(true);
    toast({ title: 'Preparing ZIP file...', description: 'Fetching and compressing files. This may take a moment.' });
    
    const zip = new JSZip();

    for (const submission of assignmentSubmissions) {
      if (submission.file_url) {
        const { signedUrl, error } = await getSignedUrl(submission.file_url);
        if (error || !signedUrl) {
            toast({ variant: 'destructive', title: 'Download Skipped', description: `Could not get file for submission ${submission.id.substring(0,8)}`});
            continue;
        }

        try {
            const response = await fetch(signedUrl);
            const fileBlob = await response.blob();
            const fileName = `${submission.student_id}_${submission.id.substring(0, 8)}_${submission.file_name}`;
            zip.file(fileName, fileBlob);
        } catch (e) {
             toast({ variant: 'destructive', title: 'Download Error', description: `Failed to fetch file for submission ${submission.id.substring(0,8)}`});
        }
      }
    }
    
    zip.generateAsync({ type: "blob" }).then((content) => {
        saveAs(content, `${assignment.title.replace(/ /g, "_")}_submissions.zip`);
        toast({ title: 'Download Starting!', description: 'Your ZIP file is being downloaded.' });
    }).catch(err => {
        toast({ variant: 'destructive', title: 'ZIP Creation Failed', description: 'Could not create the ZIP file.'});
    });

    setIsDownloading(false);
  }

  const SkeletonRow = () => (
    <TableRow>
      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
      <TableCell><Skeleton className="h-6 w-28" /></TableCell>
      <TableCell><Skeleton className="h-5 w-10" /></TableCell>
      <TableCell className="text-right"><Skeleton className="h-9 w-24 ml-auto" /></TableCell>
    </TableRow>
  );

  if (loading) {
     return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-9 w-48 mb-6" />
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-9 w-32" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-56 mb-2" />
            <Skeleton className="h-4 w-40" />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Submission ID</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <SkeletonRow />
                <SkeletonRow />
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!assignment) {
    notFound();
  }
  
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
          <p className="text-muted-foreground">Submissions for {(assignment.course as {name: string}).name}</p>
        </div>
        <Button onClick={handleDownloadAll} disabled={assignmentSubmissions.length === 0 || isDownloading}>
          {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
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
                <TableHead>Submission ID</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Actions</TableHead>
                <TableHead className="text-right">Download</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignmentSubmissions.length > 0 ? (
                assignmentSubmissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium font-mono text-xs">{submission.id.substring(0, 8).toUpperCase()}</TableCell>
                    <TableCell>{new Date(submission.submitted_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("text-xs", statusStyles[submission.status])}>
                        {submission.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{submission.grade || 'N/A'}</TableCell>
                    <TableCell>
                      <GradeSubmissionDialog submission={submission} onGrade={loadData} />
                    </TableCell>
                    <TableCell className="text-right">
                       <DownloadButton submission={submission} />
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
