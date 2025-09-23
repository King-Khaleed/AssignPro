'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, FilePlus, Loader2, Paperclip, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addAssignment } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const assignmentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  course: z.string().min(3, 'Course name is required.'),
  dueDate: z.string().refine((val) => new Date(val) > new Date(), {
    message: "Due date must be in the future.",
  }),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
  attachment: z.instanceof(File).optional(),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

export default function CreateAssignmentPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [attachment, setAttachment] = useState<File | null>(null);

    const form = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: {
            title: '',
            course: 'Computer Science 101',
            dueDate: '',
            description: ''
        },
    });

    const { formState: { isSubmitting }, setValue } = form;

    async function onSubmit(data: AssignmentFormValues) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const newAssignment = {
          id: `AS-${Date.now()}`,
          ...data,
          status: 'Not Submitted' as const,
        };

        addAssignment(newAssignment);

        toast({
            title: "Assignment Created",
            description: `The assignment "${data.title}" has been successfully created.`,
        });
        
        router.push('/dashboard/lecturer');
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAttachment(file);
            setValue('attachment', file, { shouldValidate: true });
        }
    };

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

      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
                <FilePlus className="h-6 w-6"/>
                Create New Assignment
            </CardTitle>
            <CardDescription>Fill in the details below to create a new assignment for your students.</CardDescription>
          </CardHeader>
          <CardContent>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assignment Title</FormLabel>
                            <FormControl><Input placeholder="e.g. Introduction to Algorithms" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField control={form.control} name="course" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Course</FormLabel>
                                <FormControl><Input placeholder="e.g. Computer Science 101" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="dueDate" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Due Date</FormLabel>
                                <FormControl><Input type="date" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl><Textarea placeholder="Provide a detailed description of the assignment..." rows={5} {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="attachment" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Attachment (Optional)</FormLabel>
                             <FormControl>
                                <div className="relative">
                                     <Button type="button" variant="outline" onClick={() => document.getElementById('attachment-file')?.click()}>
                                        <Paperclip className="mr-2 h-4 w-4" />
                                        {attachment ? 'Change file' : 'Attach a file'}
                                     </Button>
                                    <Input id="attachment-file" type="file" className="hidden" onChange={handleFileChange} />
                                </div>
                            </FormControl>
                             {attachment && (
                                <div className="mt-2 flex items-center justify-between text-sm p-2 bg-muted rounded-md">
                                    <span>{attachment.name}</span>
                                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setAttachment(null); setValue('attachment', undefined); }}>
                                        <X className="h-4 w-4"/>
                                    </Button>
                                </div>
                            )}
                            <FormDescription>You can attach a PDF, DOC, or other instructional files.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )} />
                    
                    <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Assignment
                    </Button>
                </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
