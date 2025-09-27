'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Transaction, User } from '@/lib/types';

const USERS_STORAGE_KEY = 'vbl_users';
const CURRENT_USER_ID_KEY = 'vbl_current_user_id';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password_part: string) => User | null;
  register: (userData: Omit<User, 'id' | 'balance' | 'transactions'>) => User;
  logout: () => void;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '{}');
      const currentUserId = localStorage.getItem(CURRENT_USER_ID_KEY);
      if (currentUserId && users[currentUserId]) {
        setUser(users[currentUserId]);
      }
    } catch (e) {
      console.error("Failed to parse auth data from localStorage", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (email: string, password_part: string): User | null => {
    setLoading(true);
    try {
      const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '{}');
      const foundUser = Object.values(users).find(
        (u: any) => u.email === email && u.password_part === password_part
      ) as User | undefined;

      if (foundUser) {
        localStorage.setItem(CURRENT_USER_ID_KEY, foundUser.id);
        setUser(foundUser);
        return foundUser;
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  const register = (userData: Omit<User, 'id' | 'balance' | 'transactions' | 'password'> & {password: string}): User => {
    setLoading(true);
    try {
      const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '{}');
      
      const existingUser = Object.values(users).find(
        (u: any) => u.email === userData.email
      );

      if (existingUser) {
        throw new Error('User with this email already exists.');
      }
      
      // NOTE: In a real app, never store passwords like this.
      // This is simplified for prototype purposes.
      const password_part = userData.password.substring(0, Math.floor(userData.password.length / 2));

      const bonusTransaction: Transaction = {
        id: crypto.randomUUID(),
        game: 'Bonus',
        type: 'Deposit',
        amount: 500,
        timestamp: new Date(),
      };

      const newUser: User = {
        id: crypto.randomUUID(),
        username: userData.username,
        email: userData.email,
        balance: 500,
        transactions: [bonusTransaction],
      };
      
      const updatedUsers = {
          ...users,
          [newUser.id]: {...newUser, password_part}
      }

      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
      localStorage.setItem(CURRENT_USER_ID_KEY, newUser.id);
      setUser(newUser);
      return newUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_ID_KEY);
    setUser(null);
  };
    
  const updateUser = (userData: User) => {
    if(!user) return;

    const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '{}');
    const password_part = users[user.id]?.password_part;

    const updatedUser = {
        ...userData,
        id: user.id
    };

    const updatedUsers = {
        ...users,
        [user.id]: {...updatedUser, password_part}
    }
    
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    setUser(updatedUser);
  };


  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
