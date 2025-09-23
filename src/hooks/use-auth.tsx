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
        
        console.log("Fetching profile for user:", user.id);
        const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
        
        if (error) {
            console.error("Error fetching profile:", error.message);
            return null;
        }
        console.log("Profile fetched:", profile);
        return profile;
    }, []);

    const refreshUser = useCallback(async () => {
        console.log("Refreshing user data...");
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const profile = await fetchUserProfile(authUser);
        setUser(profile);
    }, [fetchUserProfile]);


    useEffect(() => {
        const initializeAuth = async () => {
            setIsLoading(true);
            console.log("Initializing auth, getting session...");
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            setSession(currentSession);
            console.log("Current session:", currentSession);

            if (currentSession?.user) {
                const profile = await fetchUserProfile(currentSession.user);
                setUser(profile);
            } else {
                setUser(null);
            }
            setIsLoading(false);
            console.log("Auth initialization complete.");
        };
        
        initializeAuth();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event: AuthChangeEvent, newSession: Session | null) => {
                console.log('Auth state changed:', event, newSession);
                setSession(newSession);

                const authUser = newSession?.user ?? null;
                if (authUser) {
                    // Give the database a moment to run the trigger if it's a new signup
                    if (event === 'SIGNED_IN') {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                    const profile = await fetchUserProfile(authUser);
                    setUser(profile);
                } else {
                    setUser(null);
                }
                setIsLoading(false);
            }
        );

        return () => {
            console.log("Unsubscribing from auth state changes.");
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
