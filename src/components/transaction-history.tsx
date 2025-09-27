'use client';

import React from 'react';
import { useWallet } from '@/contexts/wallet-context';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ArrowDown, ArrowUp, Gift, IndianRupee } from 'lucide-react';

export function TransactionHistory() {
  const { transactions } = useWallet();

  return (
    <div>
      <h3 className="text-2xl font-bold text-center mb-4 font-headline">Your Activity</h3>
      <ScrollArea className="h-96 rounded-lg border">
        {transactions.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">No transactions yet. Play a game!</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Game</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-medium">{tx.game}</TableCell>
                  <TableCell>
                    <Badge variant={tx.type === 'Win' || tx.type === 'Deposit' ? 'default' : 'destructive'}>
                      {tx.type === 'Win' && <ArrowUp className="mr-1 h-3 w-3" />}
                      {tx.type === 'Loss' && <ArrowDown className="mr-1 h-3 w-3" />}
                      {tx.type === 'Deposit' && <Gift className="mr-1 h-3 w-3" />}
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell className={tx.type === 'Win' || tx.type === 'Deposit' ? 'text-green-400' : 'text-red-400'}>
                    <div className='flex items-center gap-1'>
                      <IndianRupee className='h-4 w-4' />
                      <span>{tx.amount.toLocaleString()}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDistanceToNow(tx.timestamp, { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ScrollArea>
    </div>
  );
}
