'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, session, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    console.log("Dashboard Layout Auth Check:", { isLoading, session, user });
    if (!isLoading) {
      if (!session) {
        console.log("No session, redirecting to /login");
        router.push('/login');
      } else if (!user) {
        // Session exists but profile is not loaded yet or doesn't exist.
        // The auth hook is trying to fetch it.
        // We can show a loading state here or wait.
        // For now, we will show loading until user object is available.
        console.log("Session exists, but user profile not yet loaded.");
      }
    }
  }, [session, user, isLoading, router]);

  // Combined loading state: still loading if auth is loading OR if there's a session but no user profile yet
  const isStillLoading = isLoading || (session && !user);

  if (isStillLoading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  // If loading is finished and there's still no user (which implies no session), we can redirect
  // This is a double check for the useEffect
  if (!user) {
      // This part might be briefly visible before the useEffect redirects.
      // Or we can redirect here directly.
      // router.push('/login'); // This can cause render-loop issues if not handled carefully.
      return null; // Render nothing while redirecting
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header user={user} />
      <main className="flex-1 bg-secondary/50">{children}</main>
      <Footer />
    </div>
  );
}
