
'use client';

import Link from 'next/link';
import {
  Book,
  LogOut,
  User,
  PanelLeft,
  LayoutDashboard,
  BookOpen,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export function Header({ user }: { user: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLecturer = user?.role === 'lecturer';
  const dashboardHref = isLecturer ? '/dashboard/lecturer' : '/dashboard';

  const commonNavItems = [
    { href: dashboardHref, label: 'Dashboard', icon: LayoutDashboard },
  ];

  const studentNavItems = [
    ...commonNavItems,
    { href: '/dashboard/browse-courses', label: 'Browse Courses', icon: BookOpen },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ];
  
  const lecturerNavItems = [
    ...commonNavItems,
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ];

  const navItems = isLecturer ? lecturerNavItems : studentNavItems;

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({ variant: 'destructive', title: 'Logout failed', description: error.message });
    } else {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href={dashboardHref} className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary">
          <Book className="h-6 w-6" />
          <span className="font-headline">AssignPro</span>
        </Link>
        {navItems.map((item) => (
           <Link
            key={item.label}
            href={item.href}
            className={cn("transition-colors hover:text-foreground", pathname === item.href ? "text-foreground" : "text-muted-foreground")}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetHeader className="sr-only">
             <SheetTitle>Mobile Menu</SheetTitle>
             <SheetDescription>Main navigation for the AssignPro application.</SheetDescription>
          </SheetHeader>
          <nav className="grid gap-6 text-lg font-medium">
            <Link href={dashboardHref} className="flex items-center gap-2 text-lg font-semibold text-primary mb-4">
              <Book className="h-6 w-6" />
              <span>AssignPro</span>
            </Link>
             {navItems.map((item) => (
                <SheetClose asChild key={item.label}>
                    <Link
                    href={item.href}
                    className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary", pathname.startsWith(item.href) ? "bg-muted text-primary" : "text-muted-foreground")}
                    >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                    </Link>
                </SheetClose>
             ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center justify-end gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src={user?.avatar_url || ''} alt={user?.full_name || ''} />
                <AvatarFallback>{user?.full_name?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.full_name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
