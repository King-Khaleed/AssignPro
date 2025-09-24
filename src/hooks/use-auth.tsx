'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { Profile } from '@/lib/types';

type AuthContextType = {
    user: Profile | null;
    isLoading: boolean;
    session: Session | null;
    refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Profile | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUserProfile = useCallback(async (user: User | null): Promise<Profile | null> => {
        if (!user) return null;
        
        const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
        
        if (error) {
            console.error("Error fetching profile:", error.message);
            setUser(null); // Clear user if profile fetch fails
            return null;
        }
        return profile;
    }, []);
    
    const refreshUser = useCallback(async () => {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
            const profile = await fetchUserProfile(authUser);
            setUser(profile);
        } else {
            setUser(null);
        }
    }, [fetchUserProfile]);


    useEffect(() => {
        // Set loading to true initially
        setIsLoading(true);

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event: AuthChangeEvent, newSession: Session | null) => {
                setSession(newSession);
                const authUser = newSession?.user ?? null;
                
                if (authUser) {
                    // On SIGNED_IN, there might be a delay for the db trigger to run.
                    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
                         await new Promise(resolve => setTimeout(resolve, 500));
                    }
                    const profile = await fetchUserProfile(authUser);
                    setUser(profile);
                } else {
                    setUser(null);
                }
                // Set loading to false once session and profile are processed.
                setIsLoading(false);
            }
        );

        return () => {
            authListener?.subscription.unsubscribe();
        };
    }, [fetchUserProfile]);

    const value = useMemo(() => ({
        user,
        session,
        isLoading,
        refreshUser,
    }), [user, session, isLoading, refreshUser]);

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
