"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

export interface User {
  id: string;
  full_name: string;
  email: string;
  username?: string;
  student_id?: string;
  account_type?: string;
  account_status?: string;
  role?: string;
  xp?: number;
  streak?: number;
  level?: number;
  tasks_completed_count?: number;
  problems_solved_count?: number;
  onboarding_completed?: boolean;
  created_at?: string;
  destination?: string;
  target_role?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  registerUser: (email: string, password: string, name: string) => Promise<User>;
  logout: () => void;
  updateUser: (updatedFields: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => ({} as User),
  registerUser: async () => ({} as User),
  logout: () => {},
  updateUser: () => {},
  refreshUser: async () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUserData = async () => {
    try {
      const meData = await api.getMe();
      const profileData = await api.getProfile().catch(() => null);
      const userObj: User = {
        id: meData.id,
        full_name: meData.full_name,
        email: meData.email,
        username: meData.username || meData.email.split('@')[0],
        student_id: meData.student_id || `PILOT-${meData.id.substring(0, 6).toUpperCase()}`,
        account_type: meData.account_type || "Student",
        account_status: meData.account_status || "Active",
        role: meData.role || "Learner",
        xp: meData.xp || 0,
        streak: meData.streak || 0,
        level: meData.level || 1,
        tasks_completed_count: profileData?.tasks_completed_count || 0,
        problems_solved_count: profileData?.problems_solved_count || 0,
        onboarding_completed: meData.onboarding_completed || profileData?.onboarding_completed || false,
        destination: profileData?.destination || profileData?.target_role || "AI / ML Engineer",
        target_role: profileData?.target_role || "AI / ML Engineer"
      };
      localStorage.setItem('learnpilot_user', JSON.stringify(userObj));
      setUser(userObj);
    } catch (e) {
      localStorage.removeItem('learnpilot_token');
      localStorage.removeItem('learnpilot_user');
      setUser(null);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('learnpilot_user');
    const token = localStorage.getItem('learnpilot_token');
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        fetchCurrentUserData();
      } catch (e) {
        localStorage.removeItem('learnpilot_token');
        localStorage.removeItem('learnpilot_user');
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const res = await api.login(email, password);
      localStorage.setItem('learnpilot_token', res.access_token);

      const profileData = await api.getProfile().catch(() => null);
      const userObj: User = {
        id: res.user_id,
        full_name: res.full_name || email.split('@')[0],
        email: res.email,
        student_id: `PILOT-${res.user_id.substring(0, 6).toUpperCase()}`,
        role: "Learner",
        xp: res.xp || 0,
        streak: res.streak || 0,
        level: res.level || 1,
        onboarding_completed: res.onboarding_completed || profileData?.onboarding_completed || false,
        destination: profileData?.destination || profileData?.target_role || "AI / ML Engineer",
        target_role: profileData?.target_role || "AI / ML Engineer"
      };
      localStorage.setItem('learnpilot_user', JSON.stringify(userObj));
      setUser(userObj);
      return userObj;
    } catch (err: any) {
      throw new Error(err.message || "Invalid email or password");
    }
  };

  const registerUser = async (email: string, password: string, name: string): Promise<User> => {
    try {
      const res = await api.register(email, password, name);
      localStorage.setItem('learnpilot_token', res.access_token);
      
      const userObj: User = {
        id: res.user_id,
        full_name: res.full_name || name,
        email: res.email,
        student_id: `PILOT-${res.user_id.substring(0, 6).toUpperCase()}`,
        role: "Learner",
        xp: 0,
        streak: 0,
        level: 1,
        onboarding_completed: false,
        destination: "AI / ML Engineer",
        target_role: "AI / ML Engineer"
      };
      localStorage.setItem('learnpilot_user', JSON.stringify(userObj));
      setUser(userObj);
      return userObj;
    } catch (err: any) {
      throw new Error(err.message || "Registration failed");
    }
  };

  const updateUser = (updatedFields: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const nextUser = { ...prev, ...updatedFields };
      localStorage.setItem('learnpilot_user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const refreshUser = async () => {
    await fetchCurrentUserData();
  };

  const logout = () => {
    localStorage.removeItem('learnpilot_token');
    localStorage.removeItem('learnpilot_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      registerUser,
      logout,
      updateUser,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
