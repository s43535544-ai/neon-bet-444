'use client';

import type { Transaction, User } from '@/lib/types';
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { useAuth } from './auth-context';

const DAILY_BONUS_AMOUNT = 1000;
const INITIAL_BALANCE = 5000;

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => void;
  claimDailyBonus: () => boolean;
  isBonusAvailable: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const { user, updateUser } = useAuth();
  const [balance, setBalance] = useState<number>(user?.balance ?? INITIAL_BALANCE);
  const [transactions, setTransactions] = useState<Transaction[]>(user?.transactions ?? []);
  const [isBonusAvailable, setIsBonusAvailable] = useState(true);

  const getBonusCooldownKey = useCallback(() => user ? `dailyBonusCooldown_${user.id}` : 'dailyBonusCooldown_guest', [user]);

  useEffect(() => {
    if (user) {
      setBalance(user.balance);
      setTransactions(user.transactions);
      const cooldown = localStorage.getItem(getBonusCooldownKey());
      if (cooldown && new Date().getTime() < new Date(cooldown).getTime()) {
        setIsBonusAvailable(false);
      } else {
        setIsBonusAvailable(true);
      }
    } else {
      setBalance(INITIAL_BALANCE);
      setTransactions([]);
      setIsBonusAvailable(true);
    }
  }, [user, getBonusCooldownKey]);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'timestamp'>) => {
    if (!user) return;

    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };

    let newBalance;
    if (newTransaction.type === 'Win' || newTransaction.type === 'Deposit') {
      newBalance = balance + newTransaction.amount;
    } else {
      newBalance = balance - newTransaction.amount;
    }

    const newTransactions = [newTransaction, ...transactions];
    setBalance(newBalance);
    setTransactions(newTransactions);
    
    const updatedUser: User = {
        ...user,
        balance: newBalance,
        transactions: newTransactions
    }
    updateUser(updatedUser)

  }, [balance, transactions, user, updateUser]);

  const claimDailyBonus = useCallback(() => {
    if(!user) return false;

    const now = new Date();
    const cooldownKey = getBonusCooldownKey();
    const cooldown = localStorage.getItem(cooldownKey);

    if (cooldown && now.getTime() < new Date(cooldown).getTime()) {
      return false;
    }
    
    addTransaction({
      game: 'Bonus',
      type: 'Deposit',
      amount: DAILY_BONUS_AMOUNT,
    });
    
    const nextBonusTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    localStorage.setItem(cooldownKey, nextBonusTime.toISOString());
    setIsBonusAvailable(false);
    return true;
  }, [addTransaction, user, getBonusCooldownKey]);
  
  const contextValue = {
    balance,
    transactions,
    addTransaction,
    claimDailyBonus,
    isBonusAvailable,
  };

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
