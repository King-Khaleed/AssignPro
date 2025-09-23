'use client';

import Link from 'next/link';
import {
  Book,
  LogOut,
  User,
  PanelLeft,
  LayoutDashboard,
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
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { useState } from 'react';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLecturerView = user?.role === 'lecturer';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleRoleToggle = (isLecturer: boolean) => {
    if (isLecturer) {
        router.push('/dashboard/lecturer');
    } else {
        router.push('/dashboard');
    }
  }

  const navItems = [
    { href: isLecturerView ? '/dashboard/lecturer' : '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/profile', icon: User, label: 'Profile & Settings' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href={isLecturerView ? '/dashboard/lecturer' : '/dashboard'} className="flex items-center gap-2 text-lg font-semibold md:text-base text-primary">
          <Book className="h-6 w-6" />
          <span className="font-headline">AssignPro</span>
        </Link>
        {navItems.map((item) => (
           <Link
            key={item.href}
            href={item.href}
            className={cn("transition-colors hover:text-foreground", pathname.startsWith(item.href) ? "text-foreground" : "text-muted-foreground")}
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
          <nav className="grid gap-6 text-lg font-medium">
            <Link href={isLecturerView ? '/dashboard/lecturer' : '/dashboard'} className="flex items-center gap-2 text-lg font-semibold text-primary">
              <Book className="h-6 w-6" />
              <span className="sr-only">AssignPro</span>
            </Link>
             {navItems.map((item) => (
                <SheetClose asChild key={item.href}>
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
        <div className="flex items-center space-x-2">
            <Label htmlFor="role-switch" className="text-sm hidden sm:block">
                {isLecturerView ? 'Lecturer' : 'Student'}
            </Label>
            <Switch
                id="role-switch"
                checked={isLecturerView}
                onCheckedChange={handleRoleToggle}
                aria-label="Toggle role view"
            />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src={user?.role === 'lecturer' ? "https://i.pravatar.cc/150?u=a042581f4e29026704e" : "https://i.pravatar.cc/150?u=a042581f4e29026704d"} alt={user?.name || ''} />
                <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile & Settings</span>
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
