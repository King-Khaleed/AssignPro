'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Book, GraduationCap, Briefcase, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

const passwordValidation = z.string().min(8, 'Password must be at least 8 characters long');

const studentSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
  email: z.string().email('Invalid email address.'),
  password: passwordValidation,
  registrationNumber: z.string().min(1, 'Registration number is required.'),
});

const lecturerSchema = z.object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters.'),
    email: z.string().email('Invalid email address.'),
    password: passwordValidation,
    department: z.string().min(2, 'Department is required.'),
});

type StudentFormValues = z.infer<typeof studentSchema>;
type LecturerFormValues = z.infer<typeof lecturerSchema>;

export default function RegisterPage() {
    const { toast } = useToast();
    const router = useRouter();

    const studentForm = useForm<StudentFormValues>({
        resolver: zodResolver(studentSchema),
        defaultValues: { fullName: '', email: '', password: '', registrationNumber: '' },
    });

    const lecturerForm = useForm<LecturerFormValues>({
        resolver: zodResolver(lecturerSchema),
        defaultValues: { fullName: '', email: '', password: '', department: '' },
    });

    async function onStudentSubmit(data: StudentFormValues) {
        const { fullName, registrationNumber, email, password } = data;
        
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) {
            toast({ variant: 'destructive', title: 'Registration Failed', description: authError.message });
            return;
        }

        if (authData.user) {
             const { error: profileError } = await supabase.from('profiles').insert({
                id: authData.user.id,
                email: email,
                full_name: fullName,
                role: 'student',
                registration_number: registrationNumber
             });
             
             if (profileError) {
                toast({ variant: 'destructive', title: 'Profile Creation Failed', description: profileError.message });
                return;
             }
             
             toast({
                title: "Student Account Created!",
                description: "Please check your email to confirm your registration.",
            });
            router.push('/login');
        }
    }

    async function onLecturerSubmit(data: LecturerFormValues) {
        const { fullName, department, email, password } = data;
        
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) {
            toast({ variant: 'destructive', title: 'Registration Failed', description: authError.message });
            return;
        }
        
        if (authData.user) {
            const { error: profileError } = await supabase.from('profiles').insert({
                id: authData.user.id,
                email: email,
                full_name: fullName,
                role: 'lecturer',
                department: department
             });

            if (profileError) {
                toast({ variant: 'destructive', title: 'Profile Creation Failed', description: profileError.message });
                return;
            }

            toast({
                title: "Lecturer Account Created!",
                description: "Please check your email to confirm your registration.",
            });
            router.push('/login');
        }
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-8">
      <Card className="mx-auto max-w-md w-full">
         <CardHeader className="text-center">
            <Link href="/" className="inline-flex justify-center items-center mb-4">
                <Book className="h-8 w-8 text-primary" />
                <span className="ml-2 text-2xl font-bold font-headline text-primary">AssignPro</span>
            </Link>
          <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
          <CardDescription>Choose your role and fill in the details to get started.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="student" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="student"><GraduationCap className="mr-2 h-4 w-4"/>Student</TabsTrigger>
                    <TabsTrigger value="lecturer"><Briefcase className="mr-2 h-4 w-4"/>Lecturer</TabsTrigger>
                </TabsList>
                <TabsContent value="student">
                    <Form {...studentForm}>
                        <form onSubmit={studentForm.handleSubmit(onStudentSubmit)} className="grid gap-4 mt-4">
                            <FormField control={studentForm.control} name="fullName" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={studentForm.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl><Input placeholder="m@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={studentForm.control} name="password" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl><Input type="password" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={studentForm.control} name="registrationNumber" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Registration Number</FormLabel>
                                    <FormControl><Input placeholder="U-2024-12345" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <Button type="submit" className="w-full mt-2" disabled={studentForm.formState.isSubmitting}>
                                {studentForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Student Account
                            </Button>
                        </form>
                    </Form>
                </TabsContent>
                <TabsContent value="lecturer">
                    <Form {...lecturerForm}>
                        <form onSubmit={lecturerForm.handleSubmit(onLecturerSubmit)} className="grid gap-4 mt-4">
                             <FormField control={lecturerForm.control} name="fullName" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl><Input placeholder="Dr. Jane Smith" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={lecturerForm.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl><Input placeholder="jane.smith@university.edu" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={lecturerForm.control} name="password" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl><Input type="password" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={lecturerForm.control} name="department" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Department</FormLabel>
                                    <FormControl><Input placeholder="e.g. Computer Science" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <Button type="submit" className="w-full mt-2" disabled={lecturerForm.formState.isSubmitting}>
                                {lecturerForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Create Lecturer Account
                            </Button>
                        </form>
                    </Form>
                </TabsContent>
            </Tabs>

            <div className="mt-6 text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline text-primary">
                Login
                </Link>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
