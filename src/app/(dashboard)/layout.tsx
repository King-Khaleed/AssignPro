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
    if (!isLoading) {
      if (!session) {
        router.push('/login');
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
