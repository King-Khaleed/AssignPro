import type { Assignment } from './types';

export const assignments: Assignment[] = [
  {
    id: 'CS101-01',
    title: 'Introduction to Algorithms',
    course: 'Computer Science 101',
    dueDate: '2024-09-15',
    status: 'Graded',
    description: 'Implement a sorting algorithm and analyze its complexity. The submission should include source code and a written report.',
    grade: 'A-',
    feedback: 'Excellent work on the implementation. The complexity analysis was thorough, but could have explored edge cases more deeply. Overall, a very strong submission.'
  },
  {
    id: 'PHY203-01',
    title: 'Quantum Mechanics Problem Set',
    course: 'Physics 203',
    dueDate: '2024-09-20',
    status: 'Submitted',
    description: 'Solve the provided problem set covering the principles of quantum superposition and entanglement. Show all your work.'
  },
  {
    id: 'ENG102-02',
    title: 'Literary Analysis Essay',
    course: 'English Literature 102',
    dueDate: '2024-10-01',
    status: 'Not Submitted',
    description: 'Write a 2000-word essay analyzing the use of symbolism in F. Scott Fitzgerald\'s "The Great Gatsby".'
  },
  {
    id: 'MAT301-03',
    title: 'Differential Equations Project',
    course: 'Advanced Mathematics 301',
    dueDate: '2024-08-30',
    status: 'Overdue',
    description: 'Model a real-world system using differential equations. Your submission must include a full report and simulation code.'
  },
    {
    id: 'HIS210-01',
    title: 'The Roman Empire Research Paper',
    course: 'History 210',
    dueDate: '2024-10-10',
    status: 'Not Submitted',
    description: 'A 3000-word research paper on the economic factors leading to the fall of the Western Roman Empire.'
  },
  {
    id: 'ART101-01',
    title: 'Renaissance Art Portfolio',
    course: 'Art History 101',
    dueDate: '2024-10-12',
    status: 'Not Submitted',
    description: 'Curate a digital portfolio of 10 key art pieces from the High Renaissance, with a brief analysis of each.'
  },
];
