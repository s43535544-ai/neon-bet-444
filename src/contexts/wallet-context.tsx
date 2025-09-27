'use client';

import type { Transaction } from '@/lib/types';
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

const DAILY_BONUS_AMOUNT = 1000;
const INITIAL_BALANCE = 5000;
const BONUS_COOLDOWN_KEY = 'dailyBonusCooldown';

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => void;
  claimDailyBonus: () => boolean;
  isBonusAvailable: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [balance, setBalance] = useState<number>(INITIAL_BALANCE);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isBonusAvailable, setIsBonusAvailable] = useState(true);

  React.useEffect(() => {
    const cooldown = localStorage.getItem(BONUS_COOLDOWN_KEY);
    if (cooldown && new Date().getTime() < new Date(cooldown).getTime()) {
      setIsBonusAvailable(false);
    }
  }, []);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'timestamp'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };

    setBalance((prevBalance) => {
      if (newTransaction.type === 'Win' || newTransaction.type === 'Deposit') {
        return prevBalance + newTransaction.amount;
      }
      return prevBalance - newTransaction.amount;
    });

    setTransactions((prevTransactions) => [newTransaction, ...prevTransactions]);
  }, []);

  const claimDailyBonus = useCallback(() => {
    const now = new Date();
    const cooldown = localStorage.getItem(BONUS_COOLDOWN_KEY);

    if (cooldown && now.getTime() < new Date(cooldown).getTime()) {
      return false;
    }
    
    addTransaction({
      game: 'Bonus',
      type: 'Deposit',
      amount: DAILY_BONUS_AMOUNT,
    });
    
    const nextBonusTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    localStorage.setItem(BONUS_COOLDOWN_KEY, nextBonusTime.toISOString());
    setIsBonusAvailable(false);
    return true;
  }, [addTransaction]);
  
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
