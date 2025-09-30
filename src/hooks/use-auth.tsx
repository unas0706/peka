'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { StoredData, User } from '@/lib/types';

// In a real app, this would be a proper async hashing function.
// For this MVP, we simulate it with a simple transform.
const pseudoHash = (password: string) => {
  return password.split('').reverse().join('') + '-hashed';
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => boolean;
  register: (username: string, password: string) => boolean;
  logout: () => void;
  getStoredData: () => StoredData;
  setStoredData: (data: StoredData) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PEKA_DATA_KEY = 'peka-app-data';

const getInitialData = (): StoredData => {
  if (typeof window === 'undefined') {
    return { users: [], games: [], results: {} };
  }
  try {
    const item = window.localStorage.getItem(PEKA_DATA_KEY);
    return item ? JSON.parse(item) : { users: [], games: [], results: {} };
  } catch (error) {
    return { users: [], games: [], results: {} };
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [storedData, setStoredDataState] = useState<StoredData>(getInitialData());

  useEffect(() => {
    const data = getInitialData();
    setStoredDataState(data);
    const loggedInUser = sessionStorage.getItem('peka-user');
    if (loggedInUser) {
      const foundUser = data.users.find(u => u.username === loggedInUser);
      setUser(foundUser || null);
    }
    setIsLoading(false);
  }, []);

  const setStoredData = (data: StoredData) => {
    setStoredDataState(data);
    localStorage.setItem(PEKA_DATA_KEY, JSON.stringify(data));
  };
  
  const getStoredData = () => {
    return storedData;
  }

  const login = (username: string, password: string): boolean => {
    const data = getInitialData();
    const foundUser = data.users.find(u => u.username === username);
    if (foundUser && foundUser.passwordHash === pseudoHash(password)) {
      setUser(foundUser);
      sessionStorage.setItem('peka-user', foundUser.username);
      return true;
    }
    return false;
  };

  const register = (username: string, password: string): boolean => {
    const data = getInitialData();
    if (data.users.some(u => u.username === username)) {
      return false; // User already exists
    }
    const newUser: User = { username, passwordHash: pseudoHash(password) };
    const newData = { ...data, users: [...data.users, newUser] };
    setStoredData(newData);
    setUser(newUser);
    sessionStorage.setItem('peka-user', newUser.username);
    return true;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('peka-user');
  };

  const value = { user, isLoading, login, register, logout, getStoredData, setStoredData };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
