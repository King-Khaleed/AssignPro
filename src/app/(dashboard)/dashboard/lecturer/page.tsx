'use client';

import Link from 'next/link';
import { getAssignmentsByLecturer, getSubmissionsForLecturerAssignments } from '@/lib/data';
import type { Assignment, Submission, Profile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FilePlus, Users, BarChart2, Eye, Edit, Download, Search, Loader2 } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth.tsx';
import { exportToCSV } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function LecturerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDownloading, setIsDownloading] = useState<null | 'submissions' | 'grades'>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setLoading(true);
      const [assignments, submissions] = await Promise.all([
        getAssignmentsByLecturer(user.id),
        getSubmissionsForLecturerAssignments(user.id)
      ]);
      setAllAssignments(assignments);
      setAllSubmissions(submissions);
      setLoading(false);
    }
    loadData();
  }, [user]);
  
  const filteredAssignments = useMemo(() => {
    return allAssignments.filter(assignment =>
      assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assignment.course && typeof assignment.course === 'object' && 'name' in assignment.course &&
         (assignment.course as { name: string }).name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [allAssignments, searchTerm]);

  const getSubmissionsCount = (assignmentId: string) => {
    return allSubmissions.filter(s => s.assignment_id === assignmentId).length;
  }

  const getGradedCount = (assignmentId: string) => {
     return allSubmissions.filter(s => s.assignment_id === assignmentId && s.status === 'graded').length;
  }
  
  const handleDownloadSubmissions = async () => {
    setIsDownloading('submissions');
    
    const headers = ['Assignment Title', 'Course', 'Student Name', 'Submission Date', 'Status'];
    const dataToExport = allSubmissions.map(sub => {
        const assignment = allAssignments.find(a => a.id === sub.assignment_id);
        return [
            assignment?.title || 'N/A',
            (assignment?.course as {name: string})?.name || 'N/A',
            (sub.student as Profile)?.full_name || 'N/A',
            new Date(sub.submitted_at).toLocaleString(),
            sub.status
        ];
    });

    exportToCSV(headers, dataToExport, 'all-submissions.csv');
    toast({ title: 'Submissions Exported', description: 'The submissions CSV file has been downloaded.' });
    setIsDownloading(null);
  };

  const handleDownloadGrades = async () => {
    setIsDownloading('grades');
    const gradedSubmissions = allSubmissions.filter(sub => sub.status === 'graded');

    const headers = ['Assignment Title', 'Course', 'Student Name', 'Grade', 'Graded Date', 'Feedback'];
    const dataToExport = gradedSubmissions.map(sub => {
        const assignment = allAssignments.find(a => a.id === sub.assignment_id);
        return [
            assignment?.title || 'N/A',
            (assignment?.course as {name: string})?.name || 'N/A',
            (sub.student as Profile)?.full_name || 'N/A',
            sub.grade,
            sub.graded_at ? new Date(sub.graded_at).toLocaleString() : 'N/A',
            sub.feedback || '',
        ];
    });
    
    exportToCSV(headers, dataToExport, 'all-grades.csv');
    toast({ title: 'Grades Exported', description: 'The grades CSV file has been downloaded.' });
    setIsDownloading(null);
  }
  
  const SkeletonRow = () => (
    <TableRow>
      <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
      <TableCell><Skeleton className="h-5 w-1/2" /></TableCell>
      <TableCell className="text-center"><Skeleton className="h-5 w-1/4 mx-auto" /></TableCell>
      <TableCell className="text-center"><Skeleton className="h-5 w-1/4 mx-auto" /></TableCell>
      <TableCell className="text-right">
        <div className="flex gap-2 justify-end">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-20" />
        </div>
      </TableCell>
    </TableRow>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Lecturer Dashboard</h1>
          <p className="text-muted-foreground">Manage your assignments, students, and grading.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/lecturer/create">
            <FilePlus className="mr-2 h-4 w-4" />
            Create New Assignment
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart2 className="h-5 w-5 text-primary"/>
              <span className="font-headline">Class Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
             {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            ) : (
              <>
                <div className="flex justify-between"><span>Total Assignments:</span> <span className="font-semibold">{allAssignments.length}</span></div>
                <div className="flex justify-between"><span>Total Submissions:</span> <span className="font-semibold">{allSubmissions.length}</span></div>
                <div className="flex justify-between"><span>Pending Grading:</span> <span className="font-semibold">{allSubmissions.filter(s => s.status !== 'graded').length}</span></div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
           <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary"/>
              <span className="font-headline">Student Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">View and manage student information for your course.</p>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/dashboard/lecturer/students">Manage Students</Link>
            </Button>
          </CardContent>
        </Card>
         <Card>
           <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Download className="h-5 w-5 text-primary"/>
              <span className="font-headline">Bulk Actions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-muted-foreground mb-4">Download all submissions or grades for your records.</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="w-full" onClick={handleDownloadSubmissions} disabled={isDownloading !== null || loading}>
                {isDownloading === 'submissions' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                ) : null}
                Submissions
              </Button>
              <Button variant="secondary" className="w-full" onClick={handleDownloadGrades} disabled={isDownloading !== null || loading}>
                 {isDownloading === 'grades' ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                ) : null}
                Grades
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="font-headline">Assignment Management</CardTitle>
              <CardDescription>An overview of all your created assignments.</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search assignments..." 
                className="pl-10 w-full sm:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-center">Submissions</TableHead>
                <TableHead className="text-center">Graded</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                </>
              ) : filteredAssignments.length > 0 ? (
                filteredAssignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{assignment.title}</TableCell>
                    <TableCell>{new Date(assignment.due_date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-center">{getSubmissionsCount(assignment.id)}</TableCell>
                    <TableCell className="text-center">{getGradedCount(assignment.id)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                         <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/lecturer/submissions/${assignment.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Link>
                        </Button>
                        <Button variant="secondary" size="sm" asChild>
                          <Link href={`/dashboard/lecturer/edit/${assignment.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    <p className="font-semibold mb-2">No assignments found.</p>
                    <p className="text-muted-foreground mb-4">
                      {searchTerm ? "Try adjusting your search." : "Get started by creating your first assignment."}
                    </p>
                    {!searchTerm && (
                      <Button asChild>
                        <Link href="/dashboard/lecturer/create">
                          <FilePlus className="mr-2 h-4 w-4" />
                          Create New Assignment
                        </Link>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
