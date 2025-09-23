import Link from 'next/link';
import { assignments } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle, AlertTriangle, FileText, Eye } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const statusStyles = {
  'Graded': 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  'Submitted': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
  'Not Submitted': 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700',
  'Overdue': 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
};

const statusIcons = {
    'Graded': <CheckCircle className="h-4 w-4" />,
    'Submitted': <FileText className="h-4 w-4" />,
    'Not Submitted': <Clock className="h-4 w-4" />,
    'Overdue': <AlertTriangle className="h-4 w-4" />,
}

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
       <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Welcome back, Jane!</h1>
          <p className="text-muted-foreground">Here is a list of your current and past assignments.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Switch id="lecturer-view" asChild>
            <Link href="/dashboard/lecturer" />
          </Switch>
          <Label htmlFor="lecturer-view">View as Lecturer</Label>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {assignments.map((assignment) => (
          <Card key={assignment.id} className="flex flex-col hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="text-xl font-headline leading-tight">{assignment.title}</CardTitle>
                <Badge variant="outline" className={cn("whitespace-nowrap flex items-center gap-1.5 py-1 px-3 text-xs", statusStyles[assignment.status])}>
                    {statusIcons[assignment.status]}
                    <span>{assignment.status}</span>
                </Badge>
              </div>
              <CardDescription>{assignment.course}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground line-clamp-3">{assignment.description}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                <strong>Due:</strong> {new Date(assignment.dueDate).toLocaleDateString()}
              </div>
              <div>
                {assignment.status === 'Graded' && (
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/dashboard/feedback/${assignment.id}`}>View Feedback</Link>
                  </Button>
                )}
                { (assignment.status === 'Not Submitted' || assignment.status === 'Overdue') && (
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
    </div>
  );
}
