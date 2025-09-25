

import { supabase } from './supabase';
import type { Assignment, Submission, Course, Profile, CourseEnrollment } from './types';
import { differenceInDays, isBefore } from 'date-fns';

// --- Helper Functions ---

const getDynamicStatus = (a: Assignment, submission: Submission | null): Assignment['status'] => {
    if (submission) {
        return submission.status === 'graded' ? 'Graded' : 'Submitted';
    }
    const now = new Date();
    const dueDate = new Date(a.due_date);
    if (isBefore(dueDate, now)) {
        return 'Overdue';
    }
    if (differenceInDays(dueDate, now) <= 3) {
        return 'Due Soon';
    }
    return 'Not Submitted';
};

// --- Assignment Functions ---

export const getAssignments = async (): Promise<Assignment[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    // Get the courses the student is enrolled in
    const { data: enrollments, error: enrollmentsError } = await supabase
        .from('course_enrollments')
        .select('course_id')
        .eq('student_id', user.id);
    
    if (enrollmentsError || !enrollments || enrollments.length === 0) {
        return []; // No assignments if not enrolled in any courses
    }
    
    const courseIds = enrollments.map(e => e.course_id);

    const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select(`
            *,
            course:courses(*)
        `)
        .in('course_id', courseIds);

    const { data: submissions, error: submissionsError } = await supabase
        .from('submissions')
        .select('*')
        .eq('student_id', user.id);

    if (assignmentsError || submissionsError) {
        console.error('Error fetching assignments or submissions:', assignmentsError || submissionsError);
        return [];
    }

    const assignmentsWithStatus = assignments.map(a => {
        const submission = submissions.find(s => s.assignment_id === a.id) || null;
        const status = getDynamicStatus(a, submission);
        return {
            ...a,
            status,
            grade: submission?.grade,
            feedback: submission?.feedback,
        };
    });

    return assignmentsWithStatus.sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime());
};


export const getAssignmentsByLecturer = async (lecturerId: string): Promise<Assignment[]> => {
    const { data, error } = await supabase
        .from('assignments')
        .select(`
            *,
            course:courses(*)
        `)
        .eq('lecturer_id', lecturerId)
        .order('due_date', { ascending: false });

    if (error) {
        console.error('Error fetching lecturer assignments:', error);
        return [];
    }
    return data;
};

export const getAssignmentById = async (id: string): Promise<Assignment | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('assignments')
        .select(`
            *,
            course:courses(*)
        `)
        .eq('id', id)
        .single();
    
    if (error) {
        console.error('Error fetching assignment by ID:', error);
        return null;
    }

    // If student, get submission status
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role === 'student') {
         const { data: submission } = await supabase.from('submissions')
            .select('*')
            .eq('assignment_id', id)
            .eq('student_id', user.id)
            .single();
        const status = getDynamicStatus(data, submission);
        return { 
            ...data, 
            status,
            grade: submission?.grade,
            feedback: submission?.feedback,
        };
    }

    return data;
};

export const addAssignment = async (assignment: Omit<Assignment, 'id' | 'created_at' | 'updated_at' | 'status' | 'course'>) => {
    const { data, error } = await supabase
        .from('assignments')
        .insert([assignment])
        .select()
        .single();
    
    return { data, error };
};

export const updateAssignment = async (id: string, assignment: Partial<Omit<Assignment, 'id' | 'created_at' | 'updated_at' | 'status' | 'course'>>) => {
    const { data, error } = await supabase
        .from('assignments')
        .update(assignment)
        .eq('id', id)
        .select()
        .single();
    
    return { data, error };
};


// --- Submission Functions ---

export const getSubmissionsForLecturerAssignments = async (lecturerId: string): Promise<Submission[]> => {
    const { data: assignmentsForLecturer, error: assignmentsError } = await supabase
      .from('assignments')
      .select('id')
      .eq('lecturer_id', lecturerId);
  
    if (assignmentsError || !assignmentsForLecturer) {
      console.error('Error fetching lecturer assignments for submissions:', assignmentsError);
      return [];
    }
  
    const assignmentIds = assignmentsForLecturer.map(a => a.id);
  
    if (assignmentIds.length === 0) {
      return [];
    }
  
    const { data, error } = await supabase
      .from('submissions')
      .select('*, student:student_id(id, full_name, email)')
      .in('assignment_id', assignmentIds);
  
    if (error) {
      console.error("Error fetching submissions for lecturer:", error.message, error);
      return [];
    }
    return data as unknown as Submission[];
  };
  

export const getSubmissionsForAssignment = async (assignmentId: string): Promise<Submission[]> => {
    const { data: submissions, error } = await supabase
        .from('submissions')
        .select('*')
        .eq('assignment_id', assignmentId)
        .order('submitted_at', { ascending: true });

    if (error) {
        console.error('Error fetching submissions:', error);
        return [];
    }

    if (!submissions) {
        return [];
    }

    // Manually fetch student data for each submission
    const enrichedSubmissions = await Promise.all(
        submissions.map(async (submission) => {
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('registration_number, full_name')
                .eq('id', submission.student_id)
                .maybeSingle();
            
            if (profileError) {
                 console.error(`Error fetching profile for student ${submission.student_id}:`, profileError.message);
                 return { ...submission, student: null };
            }

            return { ...submission, student: profile };
        })
    );

    console.log('Enriched submissions:', enrichedSubmissions);
    return enrichedSubmissions as Submission[];
};
  

export const addSubmission = async (submission: Omit<Submission, 'id' | 'submitted_at' | 'file_url' | 'file_name' | 'file_size' | 'status' | 'student' | 'grade' | 'feedback' | 'graded_at' | 'graded_by' | 'plagiarism_score' >, file: File) => {
    
    // 1. Check if a submission already exists for this student and assignment
    const { data: existingSubmission, error: checkError } = await supabase
        .from('submissions')
        .select('id')
        .eq('assignment_id', submission.assignment_id)
        .eq('student_id', submission.student_id)
        .single();

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116: 'exact-one' rows not found
        console.error('Error checking for existing submission:', checkError.message);
        return { data: null, error: new Error('Database error checking for existing submission.') };
    }

    if (existingSubmission) {
        return { data: null, error: new Error('You have already submitted this assignment. You cannot submit again.') };
    }

    // 2. Upload the file to Supabase Storage
    const filePath = `${submission.student_id}/${submission.assignment_id}/${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from('submissions')
        .upload(filePath, file, { upsert: true });

    if (uploadError) {
        console.error('File Upload Error:', uploadError.message);
        return { data: null, error: uploadError };
    }

    // 3. Get the public URL of the uploaded file
    const { data: { publicUrl } } = supabase.storage
        .from('submissions')
        .getPublicUrl(filePath);

    if (!publicUrl) {
        const urlError = new Error('Could not get public URL for the uploaded file.');
        console.error(urlError.message);
        return { data: null, error: urlError };
    }

    // 4. Create the submission record in the database
    const submissionData = {
        ...submission,
        file_url: publicUrl,
        file_name: file.name,
        file_size: file.size,
        submitted_at: new Date().toISOString(),
        status: 'submitted' as const,
    };
    
    const { data, error } = await supabase
        .from('submissions')
        .insert(submissionData)
        .select()
        .single();

    if (error) {
        console.error('Database Insert Error:', error.message);
    }
    
    return { data, error };
};

export const gradeSubmission = async ({ submissionId, grade, feedback, lecturerId }: { submissionId: string; grade: number; feedback: string; lecturerId: string; }) => {
    const { data, error } = await supabase
        .from('submissions')
        .update({
            grade,
            feedback,
            status: 'graded' as const,
            graded_at: new Date().toISOString(),
            graded_by: lecturerId,
        })
        .eq('id', submissionId)
        .select()
        .single();

    return { data, error };
}

// --- Student & Course Functions ---

export async function getStudentsForLecturer(lecturerId: string): Promise<(Profile & { course: Course })[]> {
    const { data, error } = await supabase.rpc('get_students_for_lecturer', { lecturer_id_param: lecturerId });

    if (error) {
        console.error("Error fetching students for lecturer:", error);
        return [];
    }

    // Process the flat data into a structured format
    const studentMap = new Map<string, Profile & { course: Course }>();
    
    // The RPC returns a list of objects with student and course info
    // We can use this directly.
    data.forEach((row: any) => {
        // Since a student can be in multiple courses, we might have multiple rows per student.
        // For this simple view, we just need one entry per student per course.
        const studentWithCourse = {
            id: row.student_id,
            email: row.student_email,
            full_name: row.student_name,
            registration_number: row.student_reg_number,
            role: 'student',
            avatar_url: null,
            created_at: row.student_created_at,
            course: {
                id: row.course_id,
                name: row.course_name,
                code: row.course_code,
                lecturer_id: row.lecturer_id,
                created_at: row.course_created_at,
                updated_at: row.course_created_at,
            }
        };
        // Use a composite key to ensure uniqueness per student-course pair
        studentMap.set(`${row.student_id}-${row.course_id}`, studentWithCourse as (Profile & { course: Course }));
    });

    return Array.from(studentMap.values());
}

export const getAllCourses = async (): Promise<(Course & { lecturer: Profile | null })[]> => {
    const { data, error } = await supabase
        .from('courses')
        .select(`
            *,
            lecturer:profiles(full_name)
        `);
    if (error) {
        console.error("Error fetching all courses:", error);
        return [];
    }
    return data;
}

export const getStudentEnrollments = async (studentId: string): Promise<CourseEnrollment[]> => {
    const { data, error } = await supabase
        .from('course_enrollments')
        .select('*')
        .eq('student_id', studentId);
    if (error) {
        console.error("Error fetching student enrollments:", error);
        return [];
    }
    return data;
}

export const enrollInCourse = async (studentId: string, courseId: string) => {
    const { data, error } = await supabase
        .from('course_enrollments')
        .insert({ student_id: studentId, course_id: courseId })
        .select()
        .single();
    
    return { data, error };
}

export async function getLecturerCourses(lecturerId: string): Promise<Course[]> {
    const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('lecturer_id', lecturerId);
    
    if (error) {
        console.error("Error fetching lecturer courses:", error);
        return [];
    }
    return data;
}

    