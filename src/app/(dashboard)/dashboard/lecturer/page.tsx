'use client';

import Link from 'next/link';
import { getAssignments, courseData, submissions, Assignment } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FilePlus, Users, BarChart2, Eye, Edit, Download, Search } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

export default function LecturerDashboard() {
  const [loading, setLoading] = useState(true);
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setAllAssignments(getAssignments());
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);
  
  const filteredAssignments = useMemo(() => {
    return allAssignments.filter(assignment =>
      assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.course.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allAssignments, searchTerm]);

  const getSubmissionsCount = (assignmentId: string) => {
    return submissions.filter(s => s.assignmentId === assignmentId).length;
  }

  const getGradedCount = (assignmentId: string) => {
     return submissions.filter(s => s.assignmentId === assignmentId && s.status === 'Graded').length;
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
                <div className="flex justify-between"><span>Total Students:</span> <span className="font-semibold">{courseData.students}</span></div>
                <div className="flex justify-between"><span>Avg. Grade:</span> <span className="font-semibold">{courseData.averageGrade}</span></div>
                <div className="flex justify-between"><span>Submission Rate:</span> <span className="font-semibold">{(courseData.submissionRate * 100).toFixed(0)}%</span></div>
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
            <Button variant="outline" className="w-full">Manage Students</Button>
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
              <Button variant="secondary" className="w-full">Submissions</Button>
              <Button variant="secondary" className="w-full">Grades</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="font-headline">Assignment Management</CardTitle>
              <CardDescription>An overview of all assignments for {courseData.name}.</CardDescription>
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
                    <TableCell>{new Date(assignment.dueDate).toLocaleDateString()}</TableCell>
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
                        <Button variant="secondary" size="sm">
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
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
