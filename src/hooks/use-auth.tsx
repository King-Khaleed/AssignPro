'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { Profile } from '@/lib/types';

type AuthContextType = {
    user: Profile | null;
    isLoading: boolean;
    refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Profile | null>(null);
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
            return null;
        }
        return profile;
    }, []);

    const refreshUser = useCallback(async () => {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const profile = await fetchUserProfile(authUser);
        setUser(profile);
    }, [fetchUserProfile]);


    useEffect(() => {
        const initializeAuth = async () => {
            setIsLoading(true);
            const { data: { session } } = await supabase.auth.getSession();
            const profile = await fetchUserProfile(session?.user ?? null);
            setUser(profile);
            setIsLoading(false);
        };
        
        initializeAuth();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event: AuthChangeEvent, session: Session | null) => {
                const profile = await fetchUserProfile(session?.user ?? null);
                setUser(profile);
                if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'SIGNED_OUT') {
                    setIsLoading(false);
                }
            }
        );

        return () => {
            authListener?.subscription.unsubscribe();
        };
    }, [fetchUserProfile]);

    const value = useMemo(() => ({
        user,
        isLoading,
        refreshUser,
    }), [user, isLoading, refreshUser]);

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

    