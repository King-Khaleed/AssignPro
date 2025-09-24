import { supabase } from './supabase';
import type { Assignment, Submission, Course, Profile } from './types';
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

    const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select(`
            *,
            course:courses(*)
        `);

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
    // If lecturer has no assignments, return empty array to prevent query error
    const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select('id')
        .eq('lecturer_id', lecturerId);

    if (assignmentsError || !assignments || assignments.length === 0) {
        if (assignmentsError) {
            console.error("Error fetching lecturer's assignments for submission check:", assignmentsError.message, assignmentsError);
        }
        return [];
    }

    const assignmentIds = assignments.map(a => a.id);

    const { data, error } = await supabase
        .from('submissions')
        .select('*, student:profiles!student_id(id, full_name)')
        .in('assignment_id', assignmentIds);

    if (error) {
        console.error("Error fetching submissions for lecturer:", error.message, error);
        return [];
    }
    return data;
}


export const getSubmissionsForAssignment = async (assignmentId: string): Promise<Submission[]> => {
    const { data, error } = await supabase
        .from('submissions')
        .select(`
            *,
            student:profiles!student_id(full_name)
        `)
        .eq('assignment_id', assignmentId)
        .order('submitted_at', { ascending: true });

    if (error) {
        console.error('Error fetching submissions for assignment:', error.message, error);
        return [];
    }
    return data;
}


export const addSubmission = async (submission: Omit<Submission, 'id' | 'submitted_at' | 'file_url' | 'file_name' | 'file_size' | 'status' | 'student' | 'grade' | 'feedback' | 'graded_at' | 'graded_by' | 'plagiarism_score' >, file: File) => {
    
    // 1. Upload the file to Supabase Storage
    const filePath = `${submission.student_id}/${submission.assignment_id}/${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from('submissions')
        .upload(filePath, file, { upsert: true });

    if (uploadError) {
        return { data: null, error: uploadError };
    }

    // 2. Get the public URL of the uploaded file
    const { data: { publicUrl } } = supabase.storage
        .from('submissions')
        .getPublicUrl(filePath);

    if (!publicUrl) {
        const urlError = new Error('Could not get public URL for the uploaded file.');
        return { data: null, error: urlError };
    }

    // 3. Create the submission record in the database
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
        .upsert(submissionData, { onConflict: 'assignment_id, student_id' })
        .select()
        .single();
    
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

// --- Course Functions ---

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
