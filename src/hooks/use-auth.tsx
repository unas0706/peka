'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { User } from '@/lib/types';
import { createUser, findUser } from '@/app/actions';

// In a real app, this would be a proper async hashing function.
// For this MVP, we simulate it with a simple transform.
const pseudoHash = (password: string) => {
  return password.split('').reverse().join('') + '-hashed';
};

interface LoginResult {
  success: boolean;
  message: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<LoginResult>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkUser = useCallback(async () => {
    setIsLoading(true);
    try {
        const loggedInUser = sessionStorage.getItem('peka-user');
        if (loggedInUser) {
          const foundUser = await findUser(loggedInUser);
          setUser(foundUser || null);
        }
    } catch (e) {
        setUser(null);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  const login = async (username: string, password: string): Promise<LoginResult> => {
    const foundUser = await findUser(username);
    if (!foundUser) {
      return { success: false, message: 'User not found.' };
    }

    const enteredPasswordHash = pseudoHash(password);
    const actualPasswordHash = foundUser.passwordHash;

    if (enteredPasswordHash !== actualPasswordHash) {
      alert(
`[DEBUG] Password Mismatch!
- Entered: '${password}' (Hashed: '${enteredPasswordHash}')
- Expected Hash: '${actualPasswordHash}'`
      );
      return { success: false, message: 'Invalid password.' };
    }

    setUser(foundUser);
    sessionStorage.setItem('peka-user', foundUser.username);
    return { success: true, message: 'Login successful.' };
  };

  const register = async (username: string, password: string): Promise<boolean> => {
    const existingUser = await findUser(username);
    if (existingUser) {
      return false; // User already exists
    }
    const newUser: User = { username, passwordHash: pseudoHash(password) };
    await createUser(newUser);
    setUser(newUser);
    sessionStorage.setItem('peka-user', newUser.username);
    return true;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('peka-user');
    // We don't need to redirect here, the header logout button does it.
  };

  const value = { user, isLoading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
