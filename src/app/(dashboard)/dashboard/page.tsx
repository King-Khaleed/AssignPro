
'use client';

import Link from 'next/link';
import { getAssignments, Assignment } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle, AlertTriangle, FileText, Inbox, Search } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const statusStyles = {
  'Graded': 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'Submitted': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  'Not Submitted': 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  'Due Soon': 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/50 dark:text-orange-300 dark:border-orange-700',
  'Overdue': 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
};

const statusIcons = {
    'Graded': <CheckCircle className="h-4 w-4" />,
    'Submitted': <FileText className="h-4 w-4" />,
    'Not Submitted': <Clock className="h-4 w-4" />,
    'Due Soon': <Clock className="h-4 w-4" />,
    'Overdue': <AlertTriangle className="h-4 w-4" />,
}

const SkeletonCard = () => (
    <Card className="flex flex-col">
        <CardHeader>
            <div className="flex items-start justify-between gap-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-6 w-24" />
            </div>
             <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent className="flex-grow space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
        </CardContent>
        <CardFooter className="flex justify-between items-center">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-9 w-24" />
        </CardFooter>
    </Card>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    async function loadAssignments() {
      if (!user) return;
      setLoading(true);
      const data = await getAssignments();
      setAssignments(data);
      setLoading(false);
    }
    loadAssignments();
  }, [user]);
  
  const filteredAssignments = useMemo(() => {
    return assignments
      .filter(assignment => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Pending') return ['Not Submitted', 'Due Soon'].includes(assignment.status);
        return assignment.status === statusFilter;
      })
      .filter(assignment => 
        assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (assignment.course && typeof assignment.course === 'object' && 'name' in assignment.course &&
         (assignment.course as { name: string }).name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
  }, [assignments, searchTerm, statusFilter]);

  if (loading) {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-3xl font-bold font-headline tracking-tight">Welcome back, {user?.full_name || 'Student'}!</h1>
                  <p className="text-muted-foreground">Here is a list of your current and past assignments.</p>
                </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
            </div>
        </div>
    );
  }

  if (assignments.length === 0) {
    return (
        <div className="container mx-auto px-4 py-8 flex items-center justify-center" style={{minHeight: 'calc(100vh - 200px)'}}>
            <div className="text-center">
                <Inbox className="h-24 w-24 mx-auto text-muted-foreground/50" />
                <h2 className="mt-6 text-2xl font-semibold font-headline">All Caught Up!</h2>
                <p className="mt-2 text-muted-foreground">You haven't enrolled in any courses with assignments yet.</p>
                 <Button asChild className="mt-4">
                  <Link href="/dashboard/browse-courses">Browse Courses</Link>
                </Button>
            </div>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
       <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Welcome back, {user?.full_name || 'Student'}!</h1>
          <p className="text-muted-foreground">Here is a list of your current and past assignments.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search assignments..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="Graded">Graded</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {filteredAssignments.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAssignments.map((assignment) => (
            <Card key={assignment.id} className="flex flex-col hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-xl font-headline leading-tight">{assignment.title}</CardTitle>
                  <Badge variant="outline" className={cn("whitespace-nowrap flex items-center gap-1.5 py-1 px-3 text-xs", statusStyles[assignment.status])}>
                      {statusIcons[assignment.status]}
                      <span>{assignment.status}</span>
                  </Badge>
                </div>
                <CardDescription>{(assignment.course && typeof assignment.course === 'object' && 'name' in assignment.course) ? (assignment.course as { name: string }).name : 'N/A'}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-3">{assignment.description}</p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  <strong>Due:</strong> {new Date(assignment.due_date).toLocaleDateString()}
                </div>
                <div>
                  {assignment.status === 'Graded' && (
                    <Button asChild variant="secondary" size="sm">
                      <Link href={`/dashboard/feedback/${assignment.id}`}>View Feedback</Link>
                    </Button>
                  )}
                  { (['Not Submitted', 'Overdue', 'Due Soon'].includes(assignment.status)) && (
                    <Button asChild size="sm">
                      <Link href={`/dashboard/submit/${assignment.id}`}>Submit</Link>
                    </Button>
                  )}
                   {assignment.status === 'Submitted' && (
                    <Button disabled variant="outline" size="sm">
                      Submitted
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
         <div className="container mx-auto px-4 py-8 flex items-center justify-center" style={{minHeight: 'calc(100vh - 350px)'}}>
            <div className="text-center">
                <Inbox className="h-24 w-24 mx-auto text-muted-foreground/50" />
                <h2 className="mt-6 text-2xl font-semibold font-headline">No Assignments Found</h2>
                <p className="mt-2 text-muted-foreground">Your search or filter returned no results. Try a different query.</p>
            </div>
        </div>
      )}
    </div>
  );
}
