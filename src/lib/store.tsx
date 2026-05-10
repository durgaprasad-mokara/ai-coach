'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// ===== TYPES =====
export interface UserProfile {
  name: string;
  phone: string;
  category: string;
  goal: string;
  language: 'Telugu' | 'English' | 'Hindi';
  credits: number;
  isLoggedIn: boolean;
  onboarded: boolean;
}

export interface SessionData {
  fluency: number;
  grammar: number;
  confidence: number;
  pronunciation: number;
  bodyLanguage: number;
  practiceTime: number; // minutes
  date: string;
  phase: number;
}

export interface AppState {
  user: UserProfile;
  sessions: SessionData[];
  currentPhase: number;
  setUser: (u: Partial<UserProfile>) => void;
  addSession: (s: SessionData) => void;
  setPhase: (p: number) => void;
  logout: () => void;
}

const defaultUser: UserProfile = {
  name: '',
  phone: '',
  category: '',
  goal: '',
  language: 'English',
  credits: 50,
  isLoggedIn: false,
  onboarded: false,
};

const AppContext = createContext<AppState | undefined>(undefined);

// ===== MOCK SESSIONS FOR DEMO =====
const generateMockSessions = (): SessionData[] => {
  const sessions: SessionData[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    sessions.push({
      fluency: 45 + Math.floor(Math.random() * 35) + (29 - i) * 0.7,
      grammar: 50 + Math.floor(Math.random() * 30) + (29 - i) * 0.6,
      confidence: 40 + Math.floor(Math.random() * 40) + (29 - i) * 0.8,
      pronunciation: 55 + Math.floor(Math.random() * 25) + (29 - i) * 0.5,
      bodyLanguage: 50 + Math.floor(Math.random() * 30) + (29 - i) * 0.6,
      practiceTime: 5 + Math.floor(Math.random() * 25),
      date: d.toISOString().split('T')[0],
      phase: Math.floor(Math.random() * 7) + 1,
    });
  }
  return sessions;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile>(defaultUser);
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [currentPhase, setCurrentPhase] = useState(1);

  useEffect(() => {
    // Load from localStorage
    try {
      const savedUser = localStorage.getItem('ai-coach-user');
      const savedSessions = localStorage.getItem('ai-coach-sessions');
      if (savedUser) setUserState(JSON.parse(savedUser));
      if (savedSessions) setSessions(JSON.parse(savedSessions));
      else setSessions(generateMockSessions());
    } catch {
      setSessions(generateMockSessions());
    }
  }, []);

  const setUser = (updates: Partial<UserProfile>) => {
    setUserState(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('ai-coach-user', JSON.stringify(next));
      return next;
    });
  };

  const addSession = (s: SessionData) => {
    setSessions(prev => {
      const next = [...prev, s];
      localStorage.setItem('ai-coach-sessions', JSON.stringify(next));
      return next;
    });
  };

  const setPhase = (p: number) => setCurrentPhase(p);

  const logout = () => {
    setUserState(defaultUser);
    localStorage.removeItem('ai-coach-user');
  };

  return (
    <AppContext.Provider value={{ user, sessions, currentPhase, setUser, addSession, setPhase, logout }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
