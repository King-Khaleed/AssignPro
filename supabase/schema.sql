-- Create profiles table
CREATE TABLE public.profiles (
    id uuid NOT NULL,
    email text NOT NULL,
    full_name text,
    "role" text NOT NULL,
    registration_number text,
    department text,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT profiles_pkey PRIMARY KEY (id),
    CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT profiles_role_check CHECK ((("role" = 'student'::text) OR ("role" = 'lecturer'::text))),
    CONSTRAINT profiles_email_key UNIQUE (email)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create courses table
CREATE TABLE public.courses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    description text,
    lecturer_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT courses_pkey PRIMARY KEY (id),
    CONSTRAINT courses_lecturer_id_fkey FOREIGN KEY (lecturer_id) REFERENCES public.profiles(id),
    CONSTRAINT courses_code_key UNIQUE (code)
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- Create course_enrollments table
CREATE TABLE public.course_enrollments (
    course_id uuid NOT NULL,
    student_id uuid NOT NULL,
    enrolled_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT course_enrollments_pkey PRIMARY KEY (course_id, student_id),
    CONSTRAINT course_enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE,
    CONSTRAINT course_enrollments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;

-- Create assignments table
CREATE TABLE public.assignments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    instructions_file_url text,
    course_id uuid NOT NULL,
    lecturer_id uuid NOT NULL,
    due_date timestamp with time zone NOT NULL,
    max_file_size integer DEFAULT 10485760, -- 10MB
    allowed_file_types text[] DEFAULT '{pdf,doc,docx}',
    status text DEFAULT 'active'::text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT assignments_pkey PRIMARY KEY (id),
    CONSTRAINT assignments_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id),
    CONSTRAINT assignments_lecturer_id_fkey FOREIGN KEY (lecturer_id) REFERENCES public.profiles(id),
    CONSTRAINT assignments_status_check CHECK ((("status" = 'active'::text) OR ("status" = 'archived'::text)))
);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Create submissions table
CREATE TABLE public.submissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    assignment_id uuid NOT NULL,
    student_id uuid NOT NULL,
    file_url text NOT NULL,
    file_name text NOT NULL,
    file_size integer NOT NULL,
    submitted_at timestamp with time zone DEFAULT now() NOT NULL,
    status text DEFAULT 'submitted'::text,
    grade integer,
    feedback text,
    plagiarism_score numeric,
    graded_at timestamp with time zone,
    graded_by uuid,
    CONSTRAINT submissions_pkey PRIMARY KEY (id),
    CONSTRAINT submissions_assignment_id_fkey FOREIGN KEY (assignment_id) REFERENCES public.assignments(id),
    CONSTRAINT submissions_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.profiles(id),
    CONSTRAINT submissions_graded_by_fkey FOREIGN KEY (graded_by) REFERENCES public.profiles(id),
    CONSTRAINT submissions_status_check CHECK ((("status" = 'submitted'::text) OR ("status" = 'graded'::text) OR ("status" = 'returned'::text)))
);

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Create notifications table
CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_pkey PRIMARY KEY (id),
    CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
    CONSTRAINT notifications_type_check CHECK (type IN ('assignment_created', 'submission_received', 'assignment_graded'))
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- Profiles
CREATE POLICY "Users can see their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Courses
CREATE POLICY "Authenticated users can see courses" ON public.courses FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Lecturers can create courses" ON public.courses FOR INSERT WITH CHECK (get_user_role(auth.uid()) = 'lecturer');
CREATE POLICY "Lecturers can update their own courses" ON public.courses FOR UPDATE USING (auth.uid() = lecturer_id);

-- Course Enrollments
CREATE POLICY "Users can see their own enrollments" ON public.course_enrollments FOR SELECT USING (auth.uid() = student_id OR is_lecturer_of_course(auth.uid(), course_id));
CREATE POLICY "Lecturers can manage enrollments for their courses" ON public.course_enrollments FOR ALL USING (is_lecturer_of_course(auth.uid(), course_id));

-- Assignments
CREATE POLICY "Students can see assignments for their enrolled courses" ON public.assignments FOR SELECT USING (is_enrolled(auth.uid(), course_id));
CREATE POLICY "Lecturers can see assignments for their courses" ON public.assignments FOR SELECT USING (is_lecturer_of_course(auth.uid(), course_id));
CREATE POLICY "Lecturers can create assignments for their courses" ON public.assignments FOR INSERT WITH CHECK (is_lecturer_of_course(auth.uid(), course_id));
CREATE POLICY "Lecturers can update their own assignments" ON public.assignments FOR UPDATE USING (auth.uid() = lecturer_id);

-- Submissions
CREATE POLICY "Students can see their own submissions" ON public.submissions FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students can create submissions" ON public.submissions FOR INSERT WITH CHECK (auth.uid() = student_id AND get_user_role(auth.uid()) = 'student');
CREATE POLICY "Lecturers can see submissions for their assignments" ON public.submissions FOR SELECT USING (is_lecturer_of_assignment(auth.uid(), assignment_id));
CREATE POLICY "Lecturers can update submissions for their assignments" ON public.submissions FOR UPDATE USING (is_lecturer_of_assignment(auth.uid(), assignment_id));

-- Notifications
CREATE POLICY "Users can see their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);

-- HELPER FUNCTIONS

-- Function to get a user's role
CREATE OR REPLACE FUNCTION get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT "role" FROM public.profiles WHERE id = user_id;
$$;

-- Function to check if a user is enrolled in a course
CREATE OR REPLACE FUNCTION is_enrolled(user_id uuid, course_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_enrollments.course_id = is_enrolled.course_id
    AND course_enrollments.student_id = is_enrolled.user_id
  );
$$;

-- Function to check if a user is the lecturer of a course
CREATE OR REPLACE FUNCTION is_lecturer_of_course(user_id uuid, course_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.courses
    WHERE courses.id = is_lecturer_of_course.course_id
    AND courses.lecturer_id = is_lecturer_of_course.user_id
  );
$$;

-- Function to check if a user is the lecturer for an assignment
CREATE OR REPLACE FUNCTION is_lecturer_of_assignment(user_id uuid, assignment_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  is_lecturer boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.assignments a
    WHERE a.id = assignment_id AND a.lecturer_id = user_id
  ) INTO is_lecturer;
  RETURN is_lecturer;
END;
$$;


-- STORAGE BUCKETS
-- Bucket for assignment instruction files
INSERT INTO storage.buckets (id, name, public) VALUES ('assignment-files', 'assignment-files', false)
ON CONFLICT (id) DO NOTHING;

-- Bucket for student submissions
INSERT INTO storage.buckets (id, name, public) VALUES ('submissions', 'submissions', false)
ON CONFLICT (id) DO NOTHING;


-- STORAGE RLS POLICIES

-- Assignment Files
CREATE POLICY "Lecturers can upload assignment files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'assignment-files'
    AND is_lecturer_of_course(auth.uid(), (storage.foldername(name))[1]::uuid)
);

CREATE POLICY "Lecturers can view their assignment files" ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'assignment-files'
    AND is_lecturer_of_course(auth.uid(), (storage.foldername(name))[1]::uuid)
);

CREATE POLICY "Enrolled students can view assignment files" ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'assignment-files'
    AND is_enrolled(auth.uid(), (storage.foldername(name))[1]::uuid)
);


-- Submission Files
CREATE POLICY "Students can upload submission files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'submissions'
    AND owner_id = auth.uid()
);

CREATE POLICY "Students can view their own submission files" ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'submissions'
    AND owner_id = auth.uid()
);

CREATE POLICY "Lecturers can view submissions for their assignments" ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'submissions'
    AND is_lecturer_of_assignment(auth.uid(), (storage.foldername(name))[1]::uuid)
);

-- SEED DATA
-- This section should be run manually after creating users in Supabase Auth.
-- Replace placeholder UUIDs with actual UUIDs from your `auth.users` and `public.profiles` tables.

-- Example Seed:
-- 1. Create a lecturer user and a student user via Supabase dashboard or client.
-- 2. Get their UUIDs.
-- 3. Run the following SQL, replacing the placeholder UUIDs.

/*
-- Assume:
-- 'lecturer_user_uuid' is the auth.uid() of your lecturer.
-- 'student_user_uuid' is the auth.uid() of your student.

-- Insert Profiles
INSERT INTO public.profiles (id, email, full_name, role, department)
VALUES ('lecturer_user_uuid', 'alan.grant@university.edu', 'Dr. Alan Grant', 'lecturer', 'Paleontology');

INSERT INTO public.profiles (id, email, full_name, role, registration_number)
VALUES ('student_user_uuid', 'jane.doe@university.edu', 'Jane Doe', 'student', 'U-2023-1001');

-- Insert Course
INSERT INTO public.courses (name, code, description, lecturer_id)
VALUES ('Introduction to Paleontology', 'PALEO101', 'A study of ancient life.', 'lecturer_user_uuid')
RETURNING id; -- Note the returned id, let's call it 'course_uuid'

-- Enroll Student
INSERT INTO public.course_enrollments (course_id, student_id)
VALUES ('course_uuid', 'student_user_uuid');

-- Insert Assignment
INSERT INTO public.assignments (title, description, course_id, lecturer_id, due_date)
VALUES ('Dinosaur Classification', 'Classify 10 dinosaurs based on their fossils.', 'course_uuid', 'lecturer_user_uuid', now() + interval '10 days');
*/
