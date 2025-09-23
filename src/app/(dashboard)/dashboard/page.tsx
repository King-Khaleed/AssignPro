import Link from 'next/link';
import { assignments } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle, AlertTriangle, FileText } from 'lucide-react';

const statusStyles = {
  'Graded': 'bg-green-100 text-green-800 border-green-300',
  'Submitted': 'bg-blue-100 text-blue-800 border-blue-300',
  'Not Submitted': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Overdue': 'bg-red-100 text-red-800 border-red-300',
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Your Assignments</h1>
        <p className="text-muted-foreground">Here is a list of your current and past assignments.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {assignments.map((assignment) => (
          <Card key={assignment.id} className="flex flex-col hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-headline leading-tight">{assignment.title}</CardTitle>
                <Badge variant="outline" className={cn("whitespace-nowrap flex items-center gap-1", statusStyles[assignment.status])}>
                    {statusIcons[assignment.status]}
                    {assignment.status}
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
