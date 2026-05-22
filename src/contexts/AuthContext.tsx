import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, UserRole } from '../types';
import { mockCandidateProfile, mockEmployerProfile } from '../data/mockData';

interface AuthContextValue {
  user: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  register: (email: string, password: string, name: string, role: UserRole, companyName?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<Profile>) => void;
  demoLogin: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        (async () => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();
          if (profile) setUser(profile as Profile);
        })();
      } else {
        const stored = localStorage.getItem('demo_user');
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          setUser(null);
        }
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string, _role: UserRole) => {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setIsLoading(false);
      throw error;
    }
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profile) setUser(profile as Profile);
    }
    setIsLoading(false);
  };

  const register = async (email: string, password: string, name: string, role: UserRole, companyName?: string) => {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setIsLoading(false);
      throw error;
    }
    if (data.user) {
      const newProfile: Partial<Profile> = {
        id: data.user.id,
        role,
        full_name: name,
        company_name: companyName || '',
        title: '',
        bio: '',
        avatar_url: '',
        company_logo: '',
        location: '',
        skills: [],
        website: '',
        linkedin: '',
      };
      await supabase.from('profiles').insert(newProfile);
      setUser({ ...newProfile, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as Profile);
    }
    setIsLoading(false);
  };

  const logout = () => {
    supabase.auth.signOut();
    localStorage.removeItem('demo_user');
    setUser(null);
  };

  const updateProfile = (updates: Partial<Profile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    if (updated.id.startsWith('candidate-') || updated.id.startsWith('employer-')) {
      localStorage.setItem('demo_user', JSON.stringify(updated));
    } else {
      supabase.from('profiles').update(updates).eq('id', user.id);
    }
  };

  const demoLogin = (role: UserRole) => {
    const profile = role === 'candidate' ? mockCandidateProfile : mockEmployerProfile;
    localStorage.setItem('demo_user', JSON.stringify(profile));
    setUser(profile);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, register, logout, updateProfile, demoLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
