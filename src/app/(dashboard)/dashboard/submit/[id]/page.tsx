
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getAssignmentById, addSubmission } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { PlagiarismChecker } from '@/components/plagiarism-checker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud, File, X, Loader2, ArrowLeft, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth.tsx';
import type { Assignment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

type Props = {
  params: { id: string };
};

export default function SubmitAssignmentPage({ params }: Props) {
  const { id } = React.use(params);
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    async function loadAssignment() {
        setLoading(true);
        const assignmentData = await getAssignmentById(id);
        if (assignmentData) {
            setAssignment(assignmentData);
        } else {
            notFound();
        }
        setLoading(false);
    }
    loadAssignment();
  }, [id]);


  if (loading || !assignment) {
    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
             <Skeleton className="h-9 w-48 mb-4" />
             <Skeleton className="h-8 w-1/2" />
             <Skeleton className="h-5 w-1/4" />
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Skeleton className="h-96 w-full" />
                </div>
                <div>
                     <Skeleton className="h-64 w-full" />
                </div>
            </div>
        </div>
    );
  }

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const selectedFile = files[0];
      if (!ALLOWED_FILE_TYPES.includes(selectedFile.type)) {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a PDF, DOC, or DOCX file.',
        });
        return;
      }
      if (selectedFile.size > MAX_FILE_SIZE) {
        toast({
          variant: 'destructive',
          title: 'File Too Large',
          description: `File size cannot exceed ${MAX_FILE_SIZE / 1024 / 1024}MB.`,
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileChange(e.dataTransfer.files);
  };
  
  const handleSubmit = async () => {
    if (!file || !user) {
      toast({
        variant: 'destructive',
        title: 'Submission Error',
        description: 'No file selected or user not found.',
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10 + Math.random() * 10;
      });
    }, 300);

    const { error } = await addSubmission({
        assignment_id: assignment.id,
        student_id: user.id,
    }, file);

    clearInterval(progressInterval);
    setUploadProgress(100);
    
    setTimeout(() => {
        setIsUploading(false);
        if (error) {
             toast({
                variant: 'destructive',
                title: 'Submission Failed',
                description: error.message,
            });
        } else {
            toast({
                title: 'Submission Successful',
                description: `Your assignment "${assignment.title}" has been submitted.`,
            });
            router.push('/dashboard');
            router.refresh();
        }
    }, 500);
  };
  
  const isSubmitted = assignment.status === 'Submitted' || assignment.status === 'Graded';

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <Button variant="outline" size="sm" asChild className="mb-4">
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline tracking-tight">{assignment.title}</h1>
            <p className="text-muted-foreground">{(assignment.course as {name: string})?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
            <PlagiarismChecker />
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <UploadCloud className="h-6 w-6"/>
                        <span className="font-headline">Submit Your File</span>
                    </CardTitle>
                    <CardDescription>
                        Upload your final document. Max 5MB. Accepted formats: PDF, DOC, DOCX.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isSubmitted ? (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-green-500 bg-green-50 rounded-lg">
                           <File className="h-10 w-10 text-green-600 mb-2" />
                           <p className="font-semibold text-green-800">You have already submitted this assignment.</p>
                           <p className="text-sm text-green-700">No further action is needed.</p>
                        </div>
                    ) : (
                        <>
                            <div 
                                className="relative border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center hover:bg-muted transition-colors"
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                            >
                                {file ? (
                                    <div className="flex flex-col items-center gap-2 text-foreground">
                                        <File className="h-10 w-10" />
                                        <span className="text-sm font-medium">{file.name}</span>
                                        <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</span>
                                        <Button variant="ghost" size="sm" className="absolute top-2 right-2 h-7 w-7 p-0" onClick={() => setFile(null)}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <UploadCloud className="h-10 w-10" />
                                        <p className="font-semibold">Drag & drop your file here</p>
                                        <p className="text-xs">or</p>
                                        <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('assignment-file')?.click()}>
                                            Browse File
                                        </Button>
                                        <input id="assignment-file" type="file" className="hidden" onChange={(e) => handleFileChange(e.target.files)} accept={ALLOWED_FILE_TYPES.join(',')} />
                                    </div>
                                )}
                            </div>
                            {isUploading && (
                                <div className="space-y-2">
                                    <Progress value={uploadProgress} className="w-full" />
                                    <p className="text-sm text-center text-muted-foreground">Uploading... {Math.round(uploadProgress)}%</p>
                                </div>
                            )}
                            
                            <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button className="w-full" disabled={!file || isUploading || isSubmitted}>
                                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <File className="mr-2 h-4 w-4"/>}
                                Submit Assignment
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Are you sure you want to submit this assignment? You won't be able to make changes after submission.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleSubmit}>Confirm & Submit</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                            </AlertDialog>
                        </>
                    )}
                </CardContent>
            </Card>

            <Card className="bg-secondary/50">
                <CardHeader>
                    <CardTitle className="text-lg font-headline">Assignment Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                    <p><strong>Due Date:</strong> {new Date(assignment.due_date).toLocaleString()}</p>
                    <div className="prose prose-sm max-w-none text-muted-foreground pt-2">
                        <p>{assignment.description}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
