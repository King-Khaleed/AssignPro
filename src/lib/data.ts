import { supabase } from './supabase';
import type { Assignment, Submission, Course } from './types';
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

    // This is a simplified logic. A real app would have a student_courses link table.
    // For now, we fetch all assignments and determine status individually.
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
        return {
            ...a,
            status: getDynamicStatus(a, submission),
        };
    });

    return assignmentsWithStatus.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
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


// --- Submission Functions ---

export const getSubmissionsForLecturerAssignments = async (lecturerId: string): Promise<Submission[]> => {
    const { data, error } = await supabase
        .from('submissions')
        .select(`
            *,
            assignment:assignments!inner(lecturer_id)
        `)
        .eq('assignment.lecturer_id', lecturerId);
    
    if (error) {
        console.error("Error fetching submissions for lecturer:", error);
        return [];
    }
    // The query returns submission where the inner join succeeded.
    return data;
}

export const getSubmissionsForAssignment = async (assignmentId: string): Promise<Submission[]> => {
    const { data, error } = await supabase
        .from('submissions')
        .select(`
            *,
            student:profiles(*)
        `)
        .eq('assignment_id', assignmentId);

    if (error) {
        console.error('Error fetching submissions for assignment:', error);
        return [];
    }
    return data;
}


export const addSubmission = async (submission: Omit<Submission, 'id' | 'submitted_at' | 'file_url' | 'file_name' | 'file_size' | 'status' | 'student'>, file: File) => {
    
    // 1. Upload the file to Supabase Storage
    const filePath = `${submission.student_id}/${submission.assignment_id}/${file.name}`;
    const { error: uploadError } = await supabase.storage
        .from('submissions')
        .upload(filePath, file);

    if (uploadError) {
        console.error('Error uploading file:', uploadError);
        return { data: null, error: uploadError };
    }

    // 2. Get the public URL of the uploaded file
    const { data: { publicUrl } } = supabase.storage
        .from('submissions')
        .getPublicUrl(filePath);

    if (!publicUrl) {
        const urlError = new Error('Could not get public URL for the uploaded file.');
        console.error(urlError);
        return { data: null, error: urlError };
    }

    // 3. Create the submission record in the database
    const { data, error } = await supabase
        .from('submissions')
        .insert([{ 
            ...submission,
            file_url: publicUrl,
            file_name: file.name,
            file_size: file.size,
            submitted_at: new Date().toISOString(),
            status: 'submitted',
         }])
        .select()
        .single();
    
    return { data, error };
};

    