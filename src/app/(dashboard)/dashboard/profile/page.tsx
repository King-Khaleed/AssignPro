'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { updateUser, User } from '@/lib/users';
import { Loader2 } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(3, 'Full name must be at least 3 characters.'),
  email: z.string().email('Invalid email address.'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "New passwords don't match.",
  path: ['confirmPassword'],
});

export default function ProfilePage() {
  const { user, login } = useAuth();
  const { toast } = useToast();

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  async function onProfileSubmit(data: z.infer<typeof profileSchema>) {
    if (!user) return;
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const updatedUserData = { ...user, name: data.name, email: data.email };
    
    // In real app, you would also need to update email on the server
    const success = updateUser(user.email, updatedUserData as User);

    if (success) {
      login(updatedUserData); // Update auth context
      toast({ title: 'Profile Updated', description: 'Your personal information has been saved.' });
    } else {
      toast({ variant: 'destructive', title: 'Update Failed', description: 'Could not update profile.' });
    }
  }

  async function onPasswordSubmit(data: z.infer<typeof passwordSchema>) {
    if (!user) return;
    await new Promise(resolve => setTimeout(resolve, 1000));

    // This is a mock check. In a real app, you'd verify against the stored hash.
    const mockDbUser = JSON.parse(localStorage.getItem('users') || '[]').find((u: User) => u.email === user.email);

    if (mockDbUser.password !== data.currentPassword) {
      passwordForm.setError('currentPassword', { message: 'Incorrect current password.' });
      return;
    }

    const success = updateUser(user.email, { password: data.newPassword } as Partial<User>);

    if (success) {
      toast({ title: 'Password Updated', description: 'Your password has been changed successfully.' });
      passwordForm.reset();
    } else {
      toast({ variant: 'destructive', title: 'Update Failed', description: 'Could not update password.' });
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
            <h1 className="text-3xl font-bold font-headline tracking-tight">Profile & Settings</h1>
            <p className="text-muted-foreground">Manage your personal information and application settings.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Personal Information</CardTitle>
            <CardDescription>Update your name and email address.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                <FormField control={profileForm.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={profileForm.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                  {profileForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                  Save Changes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Separator className="my-8" />

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Change Password</CardTitle>
            <CardDescription>Set a new password for your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                <FormField control={passwordForm.control} name="currentPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Password</FormLabel>
                    <FormControl><Input type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl><Input type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl><Input type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                  {passwordForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                  Update Password
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Separator className="my-8" />

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Notifications</CardTitle>
                <CardDescription>Manage how you receive notifications.</CardDescription>
            </Header>
            <CardContent className="space-y-4">
                 <div className="flex items-center justify-between space-x-2 p-4 border rounded-lg">
                    <FormLabel htmlFor="email-notifications" className="flex flex-col space-y-1">
                        <span>Email Notifications</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                        Receive email updates for grades and feedback.
                        </span>
                    </FormLabel>
                    <Switch id="email-notifications" defaultChecked />
                </div>
                 <div className="flex items-center justify-between space-x-2 p-4 border rounded-lg">
                    <FormLabel htmlFor="push-notifications" className="flex flex-col space-y-1">
                        <span>Push Notifications</span>
                        <span className="font-normal leading-snug text-muted-foreground">
                        Get push notifications on your devices.
                        </span>
                    </FormLabel>
                    <Switch id="push-notifications" />
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
