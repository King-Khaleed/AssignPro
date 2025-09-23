export type Assignment = {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  status: 'Not Submitted' | 'Submitted' | 'Graded' | 'Overdue';
  description: string;
  grade?: string;
  feedback?: string;
};
