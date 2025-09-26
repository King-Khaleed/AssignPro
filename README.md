# AssignPro: Modern Assignment Submission Platform

AssignPro is a feature-complete, production-ready Next.js application that provides a modern, all-in-one platform to streamline the academic workflow for both students and lecturers. It includes tools to manage assignments, check for plagiarism with AI, handle submissions, and provide feedback efficiently.

![AssignPro Student Dashboard](https://storage.googleapis.com/aip-dev-images/assignpro-student-dashboard.png)

## Key Features

- **Role-Based Authentication**: Secure login and registration for Students and Lecturers using Supabase Auth.
- **Student Dashboard**: View assigned tasks, track submission statuses (`Due Soon`, `Overdue`, `Submitted`, `Graded`), and filter assignments.
- **Lecturer Dashboard**: Manage created assignments, view submission counts, and get a statistical overview of class progress.
- **Course Management**: Students can browse and enroll in courses. Lecturers can create and manage courses.
- **Assignment Creation & Management**: Lecturers can create, edit, and manage assignments with titles, descriptions, and due dates.
- **AI-Powered Plagiarism Checker**: An integrated tool using **Genkit** and Google's Gemini models for students to check their work for plagiarism before final submission.
- **File Submission Flow**: A clean drag-and-drop interface for students to upload their assignment files (PDF, DOC, DOCX).
- **Grading & Feedback System**:
    - Lecturers can view all submissions for an assignment.
    - Download all submission files as a ZIP archive.
    - Grade submissions and provide written feedback.
- **Bulk Data Export**: Lecturers can download CSV reports of all submissions and grades.
- **Responsive Design**: Fully responsive and mobile-friendly interface built with **ShadCN UI** and **Tailwind CSS**.
- **User Profile Management**: Users can update their personal information.

## Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Authentication & Database**: [Supabase](https://supabase.com/)
- **AI Features**: [Genkit (Google)](https://firebase.google.com/docs/genkit) with Gemini models.
- **UI**: [ShadCN UI](https://ui.shadcn.com/) & [Tailwind CSS](https://tailwindcss.com/)
- **Styling**: CSS Variables for easy theming.
- **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/) for validation.
- **Deployment**: Ready for [Netlify](https://www.netlify.com/).

## Local Development Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd <repository-directory>
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Supabase Project

1.  Go to [Supabase](https://supabase.com/) and create a new project.
2.  In your project dashboard, navigate to the **SQL Editor**.
3.  Create a new query and paste the entire contents of the SQL schema from the [Database Schema](#database-schema) section below.
4.  Run the query to create all the necessary tables, policies, and functions.

### 4. Configure Environment Variables

Create a new file named `.env` in the root of your project and add the following variables. You can find these keys in your Supabase project's "Project Settings" > "API" section.

```env
# Supabase API keys
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google AI API Key for Genkit
GEMINI_API_KEY=your_gemini_api_key
```

- **`NEXT_PUBLIC_SUPABASE_URL`**: Your Supabase project URL.
- **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Your Supabase project's `anon` (public) key.
- **`GEMINI_API_KEY`**: Your API key for Google's Generative AI. You can get this from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 5. Run the Development Servers

The application requires two separate processes to run concurrently: the Next.js frontend and the Genkit AI server.

**Terminal 1: Start the Next.js App**
```bash
npm run dev
```
The application will be available at [http://localhost:9002](http://localhost:9002).

**Terminal 2: Start the Genkit AI Tools**
```bash
npm run genkit:watch
```
This starts the local server that the Next.js app calls for AI features.

## Usage Guide

You can register new users from the "Register" page.

-   **Student View**: Register as a student to see the student dashboard, browse courses, and submit assignments.
-   **Lecturer View**: Register as a lecturer to create courses and assignments, view submissions, and grade them.

---

## Database Schema

This SQL script sets up the entire database schema required for the application. Run this in your Supabase SQL Editor.

```sql
-- Create user roles enum
create type public.user_role as enum ('student', 'lecturer');

-- Create profiles table
create table public.profiles (
    id uuid not null primary key,
    updated_at timestamp with time zone,
    full_name text,
    avatar_url text,
    role public.user_role,
    department text,
    registration_number text,
    email text
);

-- RLS policy for profiles
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone." on public.profiles for select using (true);
create policy "Users can insert their own profile." on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile." on public.profiles for update using (auth.uid() = id);

-- Function to handle new user creation
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, department, registration_number, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    (new.raw_user_meta_data->>'role')::public.user_role,
    new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'registration_number',
    new.email
  );
  return new;
end;
$$;

-- Trigger to call handle_new_user on new auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create courses table
create table public.courses (
    id uuid default gen_random_uuid() not null primary key,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    name text not null,
    code text not null,
    lecturer_id uuid not null references public.profiles(id) on delete cascade
);

-- RLS policies for courses
alter table public.courses enable row level security;
create policy "Courses are viewable by authenticated users." on public.courses for select using (auth.role() = 'authenticated');
create policy "Lecturers can create courses." on public.courses for insert with check (auth.uid() = lecturer_id and (select role from public.profiles where id = auth.uid()) = 'lecturer');
create policy "Lecturers can update their own courses." on public.courses for update using (auth.uid() = lecturer_id) with check (auth.uid() = lecturer_id);

-- Create assignments table
create table public.assignments (
    id uuid default gen_random_uuid() not null primary key,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    title text not null,
    description text,
    due_date timestamp with time zone not null,
    course_id uuid not null references public.courses(id) on delete cascade,
    lecturer_id uuid not null references public.profiles(id) on delete cascade
);

-- RLS policies for assignments
alter table public.assignments enable row level security;
create policy "Assignments are viewable by enrolled students and lecturers." on public.assignments for select using (
    (select role from public.profiles where id = auth.uid()) = 'lecturer' or
    exists (select 1 from public.course_enrollments where course_id = assignments.course_id and student_id = auth.uid())
);
create policy "Lecturers can create assignments for their courses." on public.assignments for insert with check (auth.uid() = lecturer_id);
create policy "Lecturers can update their own assignments." on public.assignments for update using (auth.uid() = lecturer_id) with check (auth.uid() = lecturer_id);

-- Create course_enrollments table
create table public.course_enrollments (
    id uuid default gen_random_uuid() not null primary key,
    student_id uuid not null references public.profiles(id) on delete cascade,
    course_id uuid not null references public.courses(id) on delete cascade,
    enrolled_at timestamp with time zone default now(),
    unique (student_id, course_id)
);

-- RLS policies for course_enrollments
alter table public.course_enrollments enable row level security;
create policy "Users can view their own enrollments." on public.course_enrollments for select using (auth.uid() = student_id);
create policy "Students can enroll in courses." on public.course_enrollments for insert with check (auth.uid() = student_id and (select role from public.profiles where id = auth.uid()) = 'student');


-- Create submission status enum
create type public.submission_status as enum ('submitted', 'graded');

-- Create submissions table
create table public.submissions (
    id uuid default gen_random_uuid() not null primary key,
    assignment_id uuid not null references public.assignments(id) on delete cascade,
    student_id uuid not null references public.profiles(id) on delete cascade,
    submitted_at timestamp with time zone not null default now(),
    file_url text not null,
    file_name text,
    file_size integer,
    status public.submission_status not null,
    grade integer,
    feedback text,
    graded_at timestamp with time zone,
    graded_by uuid references public.profiles(id) on delete set null,
    plagiarism_score integer
);

-- RLS policies for submissions
alter table public.submissions enable row level security;
create policy "Students can view their own submissions." on public.submissions for select using (auth.uid() = student_id);
create policy "Lecturers can view submissions for their assignments." on public.submissions for select using (
  exists (select 1 from public.assignments where id = submissions.assignment_id and lecturer_id = auth.uid())
);
create policy "Students can create submissions." on public.submissions for insert with check (auth.uid() = student_id);
create policy "Lecturers can update submissions (for grading)." on public.submissions for update using (
  exists (select 1 from public.assignments where id = submissions.assignment_id and lecturer_id = auth.uid())
);

-- Function to get students for a lecturer
create function public.get_students_for_lecturer(lecturer_id_param uuid)
returns table (
    student_id uuid,
    student_name text,
    student_email text,
    student_reg_number text,
    student_created_at timestamp with time zone,
    course_id uuid,
    course_name text,
    course_code text,
    lecturer_id uuid,
    course_created_at timestamp with time zone
)
language sql
as $$
  select
    p.id as student_id,
    p.full_name as student_name,
    p.email as student_email,
    p.registration_number as student_reg_number,
    p.updated_at as student_created_at,
    c.id as course_id,
    c.name as course_name,
    c.code as course_code,
    c.lecturer_id,
    c.created_at as course_created_at
  from public.profiles p
  join public.course_enrollments ce on p.id = ce.student_id
  join public.courses c on ce.course_id = c.id
  where c.lecturer_id = lecturer_id_param;
$$;

-- Create Storage Bucket
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', false)
on conflict (id) do nothing;

-- RLS policies for storage bucket
create policy "Allow authenticated users to view their own files" on storage.objects for select
using ( auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'submissions');

create policy "Allow lecturers to view submission files" on storage.objects for select
using (
    bucket_id = 'submissions' and
    (select role from public.profiles where id = auth.uid()) = 'lecturer' and
    exists (
        select 1
        from public.assignments a
        join public.submissions s on a.id = s.assignment_id
        where a.lecturer_id = auth.uid()
        and s.file_url = name
    )
);

create policy "Allow students to upload files to their folder" on storage.objects for insert
with check ( auth.uid()::text = (storage.foldername(name))[1] AND bucket_id = 'submissions');

```

## Deployment

This project is optimized for deployment on [Netlify](https://www.netlify.com/).

### 1. Push to GitHub
Push your project to a GitHub repository.

### 2. Connect to Netlify
1.  Log in to Netlify and click "Add new site" > "Import an existing project".
2.  Connect to your GitHub account and select the repository for this project.

### 3. Configure Build Settings
Netlify should automatically detect that this is a Next.js project. The settings in the `netlify.toml` file will be used.
-   **Build command**: `npm run build`
-   **Publish directory**: `.next`

### 4. Add Environment Variables
In your Netlify site's dashboard, go to "Site configuration" > "Build & deploy" > "Environment" and add the same environment variables you used in your local `.env` file:
-   `NEXT_PUBLIC_SUPABASE_URL`
-   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
-   `GEMINI_API_KEY`

### 5. Deploy
Click "Deploy site". Netlify will build and deploy your application. For a detailed guide, see the `DEPLOYMENT.md` file.

---
*&copy; 2024 AssignPro. All rights reserved.*
