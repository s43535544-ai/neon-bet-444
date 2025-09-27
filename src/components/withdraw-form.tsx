'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { IndianRupee } from 'lucide-react';
import { useMemo } from 'react';

const withdrawSchema = z.object({
  amount: z.coerce
    .number()
    .min(1000, 'Minimum withdrawal amount is 1,000.'),
  upiId: z.string().min(3, 'Please enter a valid UPI ID.'),
});

type WithdrawFormValues = z.infer<typeof withdrawSchema>;

export function WithdrawForm() {
  const { balance, addTransaction, transactions } = useWallet();
  const { toast } = useToast();

  const hasSufficientDeposit = useMemo(() => {
    return transactions.some(tx => tx.type === 'Deposit' && tx.amount >= 100);
  }, [transactions]);

  const form = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: {
      amount: 1000,
      upiId: '',
    },
  });

  const onSubmit = (data: WithdrawFormValues) => {
    if (data.amount > balance) {
      form.setError('amount', { message: 'Insufficient balance.' });
      return;
    }

    if (!hasSufficientDeposit) {
        toast({
            title: 'Withdrawal Locked',
            description: 'You must deposit at least 100 coins before you can withdraw.',
            variant: 'destructive',
        });
        return;
    }

    try {
      addTransaction({
        game: 'Withdrawal',
        type: 'Loss', // Withdrawal is a loss from the wallet balance
        amount: data.amount,
      });
      toast({
        title: 'Withdrawal Successful',
        description: `${data.amount.toLocaleString()} coins will be sent to ${data.upiId} within 24 hours.`,
      });
      form.reset();
    } catch (error) {
      toast({
        title: 'Withdrawal Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="p-0 mb-6">
        <CardTitle className='text-2xl font-bold text-center font-headline'>Withdraw Funds</CardTitle>
        <CardDescription className='text-center'>
          Enter an amount and your UPI ID to withdraw.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 space-y-4">
        {!hasSufficientDeposit && (
            <div className="rounded-lg bg-destructive/20 p-4 text-center text-sm text-destructive-foreground">
                You must make a deposit of at least 100 coins to unlock withdrawals.
            </div>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" placeholder="Enter amount" {...field} className="pl-8" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="upiId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your UPI ID</FormLabel>
                  <FormControl>
                    <Input placeholder="yourname@bank" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !hasSufficientDeposit}>
              {form.formState.isSubmitting ? 'Processing...' : 'Withdraw Funds'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
