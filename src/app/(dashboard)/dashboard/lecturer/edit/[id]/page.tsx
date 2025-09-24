'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Edit, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAssignmentById, updateAssignment } from '@/lib/data';
import { useRouter, notFound } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth.tsx';
import type { Assignment } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

const assignmentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  due_date: z.string().refine((val) => new Date(val) > new Date(), {
    message: "Due date must be in the future.",
  }),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

export default function EditAssignmentPage({ params }: { params: { id: string } }) {
  const { id } = React.use(params);
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
  });

  useEffect(() => {
    async function loadAssignment() {
      if (!user) return;
      setLoading(true);
      const data = await getAssignmentById(id);
      if (data) {
        setAssignment(data);
        // Pre-fill the form with existing data
        form.reset({
            title: data.title,
            description: data.description,
            // Format the date for the datetime-local input
            due_date: data.due_date ? format(new Date(data.due_date), "yyyy-MM-dd'T'HH:mm") : '',
        });
      } else {
        notFound();
      }
      setLoading(false);
    }
    loadAssignment();
  }, [id, user, form]);

  const { formState: { isSubmitting } } = form;

  async function onSubmit(data: AssignmentFormValues) {
    if (!user || !assignment) {
      toast({ variant: 'destructive', title: 'Error', description: 'Authentication error or assignment not found.' });
      return;
    }
    
    const { error } = await updateAssignment(assignment.id, data);

    if (error) {
      toast({
        variant: 'destructive',
        title: "Error Updating Assignment",
        description: error.message,
      });
    } else {
      toast({
        title: "Assignment Updated",
        description: `The assignment "${data.title}" has been successfully updated.`,
      });
      router.push('/dashboard/lecturer');
      router.refresh();
    }
  }

  if (loading) {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <Skeleton className="h-9 w-48 mb-6" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/2 mb-2" />
                        <Skeleton className="h-4 w-3/4" />
                    </CardHeader>
                    <CardContent className="grid gap-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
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

      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
                <Edit className="h-6 w-6"/>
                Edit Assignment
            </CardTitle>
            <CardDescription>Update the details for your assignment.</CardDescription>
          </CardHeader>
          <CardContent>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assignment Title</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormItem>
                            <FormLabel>Course</FormLabel>
                            <Input value={(assignment?.course as {name: string})?.name || 'N/A'} disabled />
                        </FormItem>
                        <FormField control={form.control} name="due_date" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Due Date</FormLabel>
                                <FormControl><Input type="datetime-local" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl><Textarea rows={5} {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    
                    <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Update Assignment
                    </Button>
                </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
