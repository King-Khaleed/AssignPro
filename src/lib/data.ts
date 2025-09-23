import type { Assignment, Submission } from './types';

// Helper to get data from localStorage
const getFromStorage = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  const item = window.localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultValue;
};

// Helper to set data to localStorage
const setInStorage = <T>(key: string, value: T) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(key, JSON.stringify(value));
  }
};

const initialAssignments: Assignment[] = [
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

export const getAssignments = (): Assignment[] => {
    return getFromStorage('assignments', initialAssignments);
};

export const getAssignmentById = (id: string): Assignment | undefined => {
    const assignments = getAssignments();
    return assignments.find(a => a.id === id);
};

export const addAssignment = (assignment: Omit<Assignment, 'grade' | 'feedback'>) => {
    const assignments = getAssignments();
    const newAssignment: Assignment = {
      ...assignment,
      status: 'Not Submitted',
    }
    setInStorage('assignments', [newAssignment, ...assignments]);
};

export const updateAssignmentStatus = (id: string, status: Assignment['status']): boolean => {
    const assignments = getAssignments();
    const index = assignments.findIndex(a => a.id === id);
    if (index !== -1) {
        assignments[index].status = status;
        setInStorage('assignments', assignments);
        return true;
    }
    return false;
};

export const submissions: Submission[] = [
    {
        id: 'SUB001',
        assignmentId: 'CS101-01',
        studentName: 'Alice Johnson',
        studentId: 'U-2023-1001',
        submissionDate: '2024-09-14',
        status: 'Graded',
        grade: 'A-'
    },
    {
        id: 'SUB002',
        assignmentId: 'CS101-01',
        studentName: 'Bob Williams',
        studentId: 'U-2023-1002',
        submissionDate: '2024-09-15',
        status: 'Graded',
        grade: 'B+'
    },
    {
        id: 'SUB003',
        assignmentId: 'PHY203-01',
        studentName: 'Charlie Brown',
        studentId: 'U-2023-1003',
        submissionDate: '2024-09-19',
        status: 'Awaiting Grading'
    },
     {
        id: 'SUB004',
        assignmentId: 'PHY203-01',
        studentName: 'Diana Prince',
        studentId: 'U-2023-1004',
        submissionDate: '2024-09-20',
        status: 'Awaiting Grading'
    },
    {
        id: 'SUB005',
        assignmentId: 'CS101-01',
        studentName: 'Eve Adams',
        studentId: 'U-2023-1005',
        submissionDate: '2024-09-13',
        status: 'Graded',
        grade: 'A'
    }
];

export const courseData = {
    id: "CS101",
    name: "Computer Science 101",
    students: 45,
    averageGrade: "B+",
    submissionRate: 0.9,
}
