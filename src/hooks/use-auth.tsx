'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { Profile } from '@/lib/types';

type AuthContextType = {
    user: Profile | null;
    isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const getActiveSession = async () => {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) {
                console.error("Error getting session:", error.message);
            }
            return session;
        };

        const fetchUserProfile = async (user: User | null): Promise<Profile | null> => {
            if (!user) return null;
            
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            
            if (error) {
                console.error("Error fetching profile:", error.message);
                return null;
            }
            return profile;
        };

        const initializeAuth = async () => {
            setIsLoading(true);
            const session = await getActiveSession();
            const profile = await fetchUserProfile(session?.user ?? null);
            setUser(profile);
            setIsLoading(false);
        };
        
        initializeAuth();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event: AuthChangeEvent, session: Session | null) => {
                const profile = await fetchUserProfile(session?.user ?? null);
                setUser(profile);
                setIsLoading(false);
            }
        );

        return () => {
            authListener?.subscription.unsubscribe();
        };
    }, []);

    const value = useMemo(() => ({
        user,
        isLoading,
    }), [user, isLoading]);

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
