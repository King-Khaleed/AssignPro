export type Assignment = {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  status: 'Not Submitted' | 'Submitted' | 'Graded' | 'Overdue' | 'Due Soon';
  description: string;
  grade?: string;
  feedback?: string;
};

export type Submission = {
  id: string;
  assignmentId: string;
  studentName: string;
  studentId: string;
  submissionDate: string;
  status: 'Awaiting Grading' | 'Graded';
  grade?: string;
};
