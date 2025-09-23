'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Book } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [role, setRole] = useState<'student' | 'lecturer'>('student');

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();
        // In a real app, you'd get email/password from the form
        const user = role === 'student'
            ? { name: 'Jane Doe', email: 'jane.doe@university.edu', role: 'student' as const }
            : { name: 'Dr. Alan Grant', email: 'alan.grant@university.edu', role: 'lecturer' as const };
        
        login(user);

        if (user.role === 'student') {
            router.push('/dashboard');
        } else {
            router.push('/dashboard/lecturer');
        }
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader className="text-center">
            <Link href="/" className="inline-flex justify-center items-center mb-4">
                <Book className="h-8 w-8 text-primary" />
                <span className="ml-2 text-2xl font-bold font-headline text-primary">AssignPro</span>
            </Link>
          <CardTitle className="text-2xl font-headline">Login</CardTitle>
          <CardDescription>Enter your details below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin}>
            <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="role">I am a</Label>
                    <Select onValueChange={(value) => setRole(value as any)} defaultValue={role}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="lecturer">Lecturer</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required defaultValue={role === 'student' ? 'jane.doe@university.edu' : 'alan.grant@university.edu'} />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link href="#" className="ml-auto inline-block text-sm text-primary hover:underline">
                    Forgot your password?
                  </Link>
                </div>
                <Input id="password" type="password" required defaultValue="password" />
              </div>
              <div className="flex items-center space-x-2">
                  <Checkbox id="remember-me" />
                  <Label htmlFor="remember-me" className="text-sm font-normal">Remember me</Label>
              </div>
              <Button type="submit" className="w-full">
                  Login
              </Button>
            </div>
          </form>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="underline text-primary">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
