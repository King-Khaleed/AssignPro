export type User = {
    name: string;
    email: string;
    role: 'student' | 'lecturer';
    password?: string;
    registrationNumber?: string;
    department?: string;
};

const initialUsers: User[] = [
    { name: 'Jane Doe', email: 'jane.doe@university.edu', role: 'student', password: 'password', registrationNumber: 'U-2023-1001' },
    { name: 'Dr. Alan Grant', email: 'alan.grant@university.edu', role: 'lecturer', password: 'password', department: 'Paleontology' }
];

const getUsers = (): User[] => {
    if (typeof window === 'undefined') {
        return initialUsers;
    }
    const users = localStorage.getItem('users');
    if (!users) {
        setUsers(initialUsers);
        return initialUsers;
    }
    return JSON.parse(users);
};

const setUsers = (users: User[]) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('users', JSON.stringify(users));
    }
};

export const getUserByEmail = (email: string): User | undefined => {
    const users = getUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
};

export const addUser = (user: Omit<User, 'name'> & { fullName: string }) => {
    const users = getUsers();
    const { fullName, ...rest } = user;
    const newUser = { name: fullName, ...rest };
    setUsers([...users, newUser]);
};

export const updateUser = (email: string, updates: Partial<User>): boolean => {
    const users = getUsers();
    const userIndex = users.findIndex(user => user.email.toLowerCase() === email.toLowerCase());
    if (userIndex > -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        setUsers(users);
        return true;
    }
    return false;
};

// Initialize localStorage with default users if it's empty
if (typeof window !== 'undefined' && !localStorage.getItem('users')) {
    setUsers(initialUsers);
}
