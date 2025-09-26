# Deployment Checklist for Netlify

This document provides a step-by-step guide to deploying the AssignPro application to Netlify.

## Pre-Deployment Steps

### 1. Code Repository
- [ ] Ensure your latest code is pushed to your GitHub repository.
- [ ] Verify that the `.gitignore` file is present and correctly configured to exclude sensitive files (`.env`, `node_modules`, etc.).

### 2. Supabase Project
- [ ] Confirm your Supabase project is set up and the database schema is correctly migrated using the SQL script from `README.md`.
- [ ] Check that Row Level Security (RLS) is enabled on all tables.
- [ ] Confirm the `submissions` storage bucket exists and is set to **private**.

### 3. Environment Variables
- [ ] Collect the required environment variables. You will need:
    - `NEXT_PUBLIC_SUPABASE_URL`: Found in Supabase > Project Settings > API.
    - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Found in Supabase > Project Settings > API.
    - `GEMINI_API_KEY`: Your personal key from Google AI Studio.

## Netlify Deployment Steps

### 1. Import Project
- [ ] Log in to your Netlify account.
- [ ] Click **"Add new site"** and select **"Import an existing project"**.
- [ ] Choose **GitHub** as your provider and authorize Netlify.
- [ ] Select the repository containing your AssignPro project.

### 2. Configure Build Settings
- [ ] Netlify should automatically detect that this is a Next.js project.
- [ ] The `netlify.toml` file in the repository will configure the build settings. Verify they match:
    - **Build command**: `npm run build`
    - **Publish directory**: `.next`

### 3. Add Environment Variables
- [ ] In your new Netlify site's dashboard, navigate to **Site configuration** > **Build & deploy** > **Environment**.
- [ ] Click **"Edit variables"** and add the following keys and their corresponding values:
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - `GEMINI_API_KEY`

### 4. Deploy the Site
- [ ] Click the **"Deploy site"** button.
- [ ] Netlify will start the build and deployment process. You can monitor the progress in the "Deploys" tab.

## Post-Deployment Verification

### 1. Check Deployment Status
- [ ] Wait for the deployment to complete. It should show a "Published" status.
- [ ] Open the live URL provided by Netlify (e.g., `your-site-name.netlify.app`).

### 2. Test Core Functionality
- [ ] **Registration**:
    - [ ] Create a new **Student** account.
    - [ ] Create a new **Lecturer** account.
    - [ ] Check your email for the Supabase confirmation link and verify both accounts.
- [ ] **Login**:
    - [ ] Log in with both the student and lecturer accounts to ensure role-based dashboards are working.
- [ ] **Lecturer Flow**:
    - [ ] Create a new course.
    - [ ] Create a new assignment for that course.
- [ ] **Student Flow**:
    - [ ] Log in as the student.
    - [ ] Browse and enroll in the course created by the lecturer.
    - [ ] Navigate to the dashboard and find the new assignment.
- [ ] **Submission and Grading**:
    - [ ] As the student, submit a test document for the assignment.
    - [ ] As the lecturer, go to the assignment's submissions page and verify the submission appears.
    - [ ] Test the **Download** button for the submission.
    - [ ] Grade the submission and provide feedback.
- [ ] **AI Feature**:
    - [ ] As the student, test the AI Plagiarism Checker on the submission page.

### 3. Troubleshooting
- If you encounter a "Bucket not found" error, double-check that the `submissions` storage bucket exists in Supabase and that its name is spelled correctly.
- If you have authentication issues, ensure your Site URL in **Supabase > Authentication > URL Configuration** is set to your Netlify site's URL.
- Check the function logs in Netlify if you encounter server-side errors.
