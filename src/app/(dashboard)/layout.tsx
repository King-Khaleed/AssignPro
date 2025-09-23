'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        const isLecturerRoute = pathname.startsWith('/dashboard/lecturer');
        const isStudentRoute = !isLecturerRoute;

        if (user?.role === 'lecturer' && isStudentRoute && pathname !== '/dashboard/profile') {
           router.push('/dashboard/lecturer');
        } else if (user?.role === 'student' && isLecturerRoute) {
            router.push('/dashboard');
        } else {
            setIsChecking(false);
        }
      }
    }
  }, [isAuthenticated, isLoading, user, router, pathname]);

  if (isLoading || isChecking) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 bg-secondary/50">{children}</main>
      <Footer />
    </div>
  );
}
