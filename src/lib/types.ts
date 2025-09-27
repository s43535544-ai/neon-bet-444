export type Transaction = {
  id: string;
  game: 'Aviator' | 'Mines' | 'Bonus' | 'Deposit' | 'Withdrawal';
  type: 'Win' | 'Loss' | 'Deposit';
  amount: number;
  timestamp: Date;
};

export type LeaderboardEntry = {
  id: number;
  rank: number;
  username: string;
  avatar: string;
  winnings: number;
};

export type RiskLevel = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string; // Should not be stored in client-side state
  balance: number;
  transactions: Transaction[];
}
