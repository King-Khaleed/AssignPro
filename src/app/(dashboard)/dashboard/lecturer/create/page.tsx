'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { ArrowLeft, FilePlus, Loader2, PlusCircle, Paperclip, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addAssignment } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { supabase } from '@/lib/supabase';
import type { Course } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const assignmentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  course_id: z.string().uuid("Please select a course."),
  due_date: z.string().refine((val) => new Date(val) > new Date(), {
    message: "Due date must be in the future.",
  }),
  description: z.string().min(20, 'Description must be at least 20 characters long.'),
});

const newCourseSchema = z.object({
    name: z.string().min(3, "Course name must be at least 3 characters."),
    code: z.string().min(3, "Course code must be at least 3 characters."),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;
type NewCourseFormValues = z.infer<typeof newCourseSchema>;

function CreateCourseDialog({ lecturerId, onCourseCreated }: { lecturerId: string, onCourseCreated: (newCourse: Course) => void }) {
    const { toast } = useToast();
    const [isCreating, setIsCreating] = useState(false);
    const [open, setOpen] = useState(false);
    const form = useForm<NewCourseFormValues>({
        resolver: zodResolver(newCourseSchema),
        defaultValues: { name: '', code: '' },
    });

    async function onSubmit(data: NewCourseFormValues) {
        setIsCreating(true);
        const { data: newCourse, error } = await supabase
            .from('courses')
            .insert({ ...data, lecturer_id: lecturerId })
            .select()
            .single();
        
        setIsCreating(false);

        if (error) {
            toast({ variant: 'destructive', title: "Error creating course", description: error.message });
        } else {
            toast({ title: "Course Created", description: `"${newCourse.name}" has been successfully created.` });
            onCourseCreated(newCourse);
            form.reset();
            setOpen(false); // Close the dialog
        }
    }
    
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Course
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a New Course</DialogTitle>
                    <DialogDescription>
                        Fill in the details below to add a new course. You can then select it for your assignment.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Course Name</FormLabel>
                                <FormControl><Input placeholder="e.g. Introduction to AI" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="code" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Course Code</FormLabel>
                                <FormControl><Input placeholder="e.g. CS101" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancel</Button>
                            </DialogClose>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Course
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default function CreateAssignmentPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loadingCourses, setLoadingCourses] = useState(true);

    const form = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: {
            title: '',
            course_id: '',
            due_date: '',
            description: ''
        },
    });

    const fetchCourses = async () => {
        if (!user) return;
        setLoadingCourses(true);
        const { data, error } = await supabase
            .from('courses')
            .select('*')
            .eq('lecturer_id', user.id);
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error fetching courses', description: error.message });
        } else {
            setCourses(data);
        }
        setLoadingCourses(false);
    }

    useEffect(() => {
        fetchCourses();
    }, [user, toast]);

    const handleCourseCreated = (newCourse: Course) => {
        setCourses(prev => [...prev, newCourse]);
        form.setValue('course_id', newCourse.id);
    }

    const { formState: { isSubmitting } } = form;

    async function onSubmit(data: AssignmentFormValues) {
        if (!user) {
            toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to create an assignment.' });
            return;
        }
        
        const { error } = await addAssignment({ ...data, lecturer_id: user.id });

        if (error) {
            toast({
                variant: 'destructive',
                title: "Error Creating Assignment",
                description: error.message,
            });
        } else {
            toast({
                title: "Assignment Created",
                description: `The assignment "${data.title}" has been successfully created.`,
            });
            router.push('/dashboard/lecturer');
        }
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
                         <FormField control={form.control} name="course_id" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Course</FormLabel>
                                 {!loadingCourses && courses.length === 0 ? (
                                    <div className="flex flex-col items-start gap-2 rounded-lg border p-4">
                                        <p className="text-sm text-muted-foreground">No courses found. Please create one first.</p>
                                        {user && <CreateCourseDialog lecturerId={user.id} onCourseCreated={handleCourseCreated} />}
                                    </div>
                                ) : (
                                     <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value} disabled={loadingCourses}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder={loadingCourses ? "Loading courses..." : "Select a course..."} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {courses.map(course => (
                                                <SelectItem key={course.id} value={course.id}>
                                                    {course.name} ({course.code})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="due_date" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Due Date</FormLabel>
                                <FormControl><Input type="datetime-local" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                     { !loadingCourses && courses.length > 0 && user && (
                       <div className="flex justify-end -mt-4">
                            <CreateCourseDialog lecturerId={user.id} onCourseCreated={handleCourseCreated} />
                       </div>
                    )}


                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl><Textarea placeholder="Provide a detailed description of the assignment..." rows={5} {...field} /></FormControl>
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
