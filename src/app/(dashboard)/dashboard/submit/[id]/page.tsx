'use client';

import { useState } from 'react';
import { assignments } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { PlagiarismChecker } from '@/components/plagiarism-checker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud, File, X, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import Link from 'next/link';

type Props = {
  params: { id: string };
};

export default function SubmitAssignmentPage({ params }: Props) {
  const assignment = assignments.find((a) => a.id === params.id && (a.status === 'Not Submitted' || a.status === 'Overdue'));
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();
  const router = useRouter();

  if (!assignment) {
    notFound();
  }

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const selectedFile = files[0];
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (allowedTypes.includes(selectedFile.type)) {
        setFile(selectedFile);
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a PDF, DOC, or DOCX file.',
        });
      }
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
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No file selected',
        description: 'Please select a file to submit.',
      });
      return;
    }

    setIsUploading(true);
    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 5;
      });
    }, 200);

    // Simulate network request
    await new Promise(resolve => setTimeout(resolve, 4000));

    clearInterval(progressInterval);
    setUploadProgress(100);
    
    setTimeout(() => {
        setIsUploading(false);
        toast({
            title: 'Submission Successful',
            description: `Your assignment "${assignment.title}" has been submitted.`,
        });
        router.push('/dashboard');
    }, 500);
  };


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
            <p className="text-muted-foreground">{assignment.course}</p>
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
                        Upload your final document. Accepted formats: PDF, DOC, DOCX.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                                <input id="assignment-file" type="file" className="hidden" onChange={(e) => handleFileChange(e.target.files)} accept=".pdf,.doc,.docx" />
                            </div>
                        )}
                    </div>
                    {isUploading && (
                        <div className="space-y-2">
                            <Progress value={uploadProgress} className="w-full" />
                            <p className="text-sm text-center text-muted-foreground">Uploading...</p>
                        </div>
                    )}
                    
                     <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button className="w-full" disabled={!file || isUploading}>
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

                </CardContent>
            </Card>

            <Card className="bg-secondary/50">
                <CardHeader>
                    <CardTitle className="text-lg font-headline">Assignment Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                    <p><strong>Due Date:</strong> {new Date(assignment.dueDate).toLocaleDateString()}</p>
                    <p className="text-muted-foreground pt-2">{assignment.description}</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
