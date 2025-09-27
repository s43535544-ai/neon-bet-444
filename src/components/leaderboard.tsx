'use client';

import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { leaderboardData } from '@/lib/mock-data';
import { Crown, IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Leaderboard() {
  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-yellow-600';
    return 'text-foreground';
  };

  return (
    <div>
      <h3 className="text-2xl font-bold text-center mb-4 font-headline">Top 10 Players</h3>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px] text-center">Rank</TableHead>
              <TableHead>Player</TableHead>
              <TableHead className="text-right">Winnings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaderboardData.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-medium text-center">
                  <div className={cn("flex items-center justify-center gap-1", getRankColor(entry.rank))}>
                    {entry.rank <= 3 && <Crown className="h-5 w-5" />}
                    <span>{entry.rank}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={entry.avatar} alt={entry.username} data-ai-hint="profile avatar" />
                      <AvatarFallback>{entry.username.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{entry.username}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2 text-primary">
                    <IndianRupee className="h-4 w-4" />
                    <span className="font-semibold">{entry.winnings.toLocaleString()}</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
