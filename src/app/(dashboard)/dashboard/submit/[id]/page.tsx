import { assignments } from '@/lib/data';
import { notFound } from 'next/navigation';
import { PlagiarismChecker } from '@/components/plagiarism-checker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UploadCloud, File } from 'lucide-react';

type Props = {
  params: { id: string };
};

export default function SubmitAssignmentPage({ params }: Props) {
  const assignment = assignments.find((a) => a.id === params.id);

  if (!assignment) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">{assignment.title}</h1>
        <p className="text-muted-foreground">{assignment.course}</p>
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
                        Once you are ready, upload your final document here.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="assignment-file">Assignment File</Label>
                        <Input id="assignment-file" type="file" />
                    </div>
                    <Button className="w-full">
                        <File className="mr-2 h-4 w-4"/>
                        Submit Assignment
                    </Button>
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
