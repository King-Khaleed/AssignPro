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

/**
 * Represents a single assignment in the system.
 * It includes details about the assignment, its due date, status, and any associated grading information.
 */
export type Assignment = {
  /** A unique identifier for the assignment (e.g., 'CS101-01'). */
  id: string;
  /** The title of the assignment. */
  title: string;
  /** The course to which the assignment belongs (e.g., 'Computer Science 101'). */
  course: string;
  /** The due date of the assignment in ISO string format. */
  dueDate: string;
  /** The current status of the assignment for a given student. */
  status: 'Not Submitted' | 'Submitted' | 'Graded' | 'Overdue' | 'Due Soon';
  /** A detailed description or instructions for the assignment. */
  description: string;
  /** The grade received for the assignment (e.g., 'A-', '85%'). Optional. */
  grade?: string;
  /** The feedback provided by the lecturer for the assignment. Optional. */
  feedback?: string;
};

/**
 * Represents a student's submission for a specific assignment.
 * It links a student to an assignment and includes details about the submission itself.
 */
export type Submission = {
  /** A unique identifier for the submission (e.g., 'SUB001'). */
  id: string;
  /** The ID of the assignment this submission is for. Foreign key to `Assignment`. */
  assignmentId: string;
  /** The name of the student who made the submission. */
  studentName: string;
  /** The unique ID of the student. */
  studentId: string;
  /** The date of the submission in string format. */
  submissionDate: string;
  /** The grading status of the submission. */
  status: 'Awaiting Grading' | 'Graded';
  /** The grade assigned to this submission. Optional. */
  grade?: string;
};
