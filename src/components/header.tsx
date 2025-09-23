'use client';

import Link from 'next/link';
import {
  Book,
  Home,
  LogOut,
  User,
  PanelLeft,
  Briefcase,
  GraduationCap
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
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();
  const isLecturerView = pathname.includes('/lecturer');

  const navItems = [
    { href: '/dashboard', icon: GraduationCap, label: 'Student Dashboard', lecturer: false },
    { href: '/dashboard/lecturer', icon: Briefcase, label: 'Lecturer Dashboard', lecturer: true },
    { href: '/dashboard/profile', icon: User, label: 'Profile & Settings', lecturer: null },
  ];
  
  const currentNavItems = isLecturerView 
    ? navItems.filter(item => item.lecturer || item.lecturer === null)
    : navItems.filter(item => !item.lecturer || item.lecturer === null);


  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary">
          <Book className="h-6 w-6" />
          <span className="font-headline">AssignPro</span>
        </Link>
        {currentNavItems.map((item) => (
           <Link
            key={item.href}
            href={item.href}
            className={cn("transition-colors hover:text-foreground", pathname === item.href ? "text-foreground" : "text-muted-foreground")}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <nav className="grid gap-6 text-lg font-medium">
            <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold text-primary">
              <Book className="h-6 w-6" />
              <span className="sr-only">AssignPro</span>
            </Link>
             {currentNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn("flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary", pathname.startsWith(item.href) ? "bg-muted text-primary" : "text-muted-foreground")}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
             ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center justify-end gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src={isLecturerView ? "https://i.pravatar.cc/150?u=a042581f4e29026704e" : "https://i.pravatar.cc/150?u=a042581f4e29026704d"} alt="User" />
                <AvatarFallback>{isLecturerView ? 'L' : 'S'}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{isLecturerView ? 'Lecturer Account' : 'Student Account'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile & Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href="/login">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
