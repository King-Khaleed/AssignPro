'use client';

import Link from 'next/link';
import { getAssignments, courseData } from '@/lib/data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FilePlus, Users, BarChart2, Eye, Edit, Download } from 'lucide-react';
import { submissions } from '@/lib/data';
import { useMemo } from 'react';

export default function LecturerDashboard() {
  const assignments = useMemo(() => getAssignments(), []);

  const getSubmissionsCount = (assignmentId: string) => {
    return submissions.filter(s => s.assignmentId === assignmentId).length;
  }

  const getGradedCount = (assignmentId: string) => {
     return submissions.filter(s => s.assignmentId === assignmentId && s.status === 'Graded').length;
  }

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
            <div className="flex justify-between"><span>Total Students:</span> <span className="font-semibold">{courseData.students}</span></div>
            <div className="flex justify-between"><span>Avg. Grade:</span> <span className="font-semibold">{courseData.averageGrade}</span></div>
            <div className="flex justify-between"><span>Submission Rate:</span> <span className="font-semibold">{(courseData.submissionRate * 100).toFixed(0)}%</span></div>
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
          <CardTitle className="font-headline">Assignment Management</CardTitle>
          <CardDescription>An overview of all assignments for {courseData.name}.</CardDescription>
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
              {assignments.map((assignment) => (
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
