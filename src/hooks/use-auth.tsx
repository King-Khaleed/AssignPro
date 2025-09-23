'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

type User = {
    name: string;
    email: string;
    role: 'student' | 'lecturer';
};

type AuthContextType = {
    isAuthenticated: boolean;
    user: User | null;
    isLoading: boolean;
    login: (user: User) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'assignpro_auth';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        try {
            const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
            if (storedAuth) {
                const parsedAuth = JSON.parse(storedAuth);
                if (parsedAuth.user && parsedAuth.isAuthenticated) {
                    setUser(parsedAuth.user);
                }
            }
        } catch (error) {
            console.error("Failed to parse auth from localStorage", error);
            localStorage.removeItem(AUTH_STORAGE_KEY);
        }
        setIsLoading(false);
    }, []);

    const login = useCallback((userData: User) => {
        const authData = { user: userData, isAuthenticated: true };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setUser(null);
    }, []);

    const value = {
        isAuthenticated: !!user,
        user,
        isLoading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
