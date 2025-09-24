
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { getAllCourses, getStudentEnrollments, enrollInCourse } from '@/lib/data';
import type { Course, Profile, CourseEnrollment } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, Search, CheckCircle, BookOpen, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function CourseCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-2/3" />
      </CardContent>
      <CardFooter className="flex justify-between">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-9 w-24" />
      </CardFooter>
    </Card>
  );
}

export default function BrowseCoursesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<(Course & { lecturer: Profile | null })[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      setLoading(true);
      const [coursesData, enrollmentsData] = await Promise.all([
        getAllCourses(),
        getStudentEnrollments(user.id),
      ]);
      setCourses(coursesData);
      setEnrollments(enrollmentsData);
      setLoading(false);
    }
    loadData();
  }, [user]);

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    setEnrollingCourseId(courseId);
    const { data, error } = await enrollInCourse(user.id, courseId);
    if (error) {
      toast({ variant: 'destructive', title: 'Enrollment failed', description: error.message });
    } else if (data) {
      toast({ title: 'Enrolled successfully!', description: 'You can now access the course assignments.' });
      setEnrollments(prev => [...prev, data]);
    }
    setEnrollingCourseId(null);
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(course =>
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.lecturer?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [courses, searchTerm]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight flex items-center gap-3">
            <BookOpen className="h-8 w-8" />
            Browse Courses
          </h1>
          <p className="text-muted-foreground">Find and enroll in available courses.</p>
        </div>
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            className="pl-10 w-full sm:w-80"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <CourseCardSkeleton />
          <CourseCardSkeleton />
          <CourseCardSkeleton />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map(course => {
            const isEnrolled = enrollments.some(e => e.course_id === course.id);
            const isEnrolling = enrollingCourseId === course.id;
            return (
              <Card key={course.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="font-headline">{course.name}</CardTitle>
                  <CardDescription>{course.code}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-4 w-4"/>
                        <span>{course.lecturer?.full_name || 'N/A'}</span>
                   </div>
                </CardContent>
                <CardFooter>
                  {isEnrolled ? (
                    <Button variant="outline" disabled className="w-full">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Enrolled
                    </Button>
                  ) : (
                    <Button onClick={() => handleEnroll(course.id)} disabled={isEnrolling} className="w-full">
                      {isEnrolling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Enroll
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
