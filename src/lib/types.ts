
/**
 * @fileoverview This file contains all the core TypeScript types used throughout the AssignPro application.
 * Defining these types in a central location ensures data consistency and provides a single source of truth
 * for the data structures expected by components and functions.
 */

import type { Database } from './types_db';

/**
 * Represents a user profile in the system.
 */
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Course = Database['public']['Tables']['courses']['Row'];
export type CourseEnrollment = Database['public']['Tables']['course_enrollments']['Row'];

/**
 * Represents a single assignment in the system.
 * It includes details about the assignment, its due date, status, and any associated grading information.
 */
export type Assignment = Omit<Database['public']['Tables']['assignments']['Row'], 'course_id'> & {
  /** The current status of the assignment for a given student. */
  status: 'Not Submitted' | 'Submitted' | 'Graded' | 'Overdue' | 'Due Soon';
  /** The full course object, expanded from the course_id foreign key. */
  course: Course | { [key: string]: unknown };
  /** Optional grade if the assignment has been graded. */
  grade?: number | null;
  /** Optional feedback if the assignment has been graded. */
  feedback?: string | null;
};

/**
 * Represents a student's submission for a specific assignment.
 * It links a student to an assignment and includes details about the submission itself.
 */
export type Submission = Omit<Database['public']['Tables']['submissions']['Row'], 'student_id'> & {
  /** The full profile object of the student, expanded from the student_id foreign key. */
  student: Profile | { [key: string]: unknown };
  /** The expanded profile from a join, may not be aliased as `student`. */
  profiles: Partial<Profile> | null;
};
