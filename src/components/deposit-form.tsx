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
import { Copy } from 'lucide-react';
import { useState } from 'react';

const depositSchema = z.object({
  amount: z.coerce
    .number()
    .min(1, 'Deposit amount must be at least 1.')
    .max(100000, 'You cannot deposit more than 100,000 at a time.'),
});

type DepositFormValues = z.infer<typeof depositSchema>;

const UPI_ID = '6388392917@ybl';

export function DepositForm() {
  const { addTransaction } = useWallet();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const form = useForm<DepositFormValues>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: 1000,
    },
  });

  function onSubmit(data: DepositFormValues) {
    try {
      addTransaction({
        game: 'Deposit',
        type: 'Deposit',
        amount: data.amount,
      });
      toast({
        title: 'Deposit Confirmed',
        description: `We've received your confirmation. ${data.amount.toLocaleString()} coins have been added to your wallet.`,
      });
      form.reset();
    } catch (error) {
      toast({
        title: 'Deposit Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(UPI_ID).then(() => {
      setCopied(true);
      toast({ title: 'UPI ID Copied!' });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="p-0 mb-6">
        <CardTitle className='text-2xl font-bold text-center font-headline'>Add Funds</CardTitle>
        <CardDescription className='text-center'>
            Send money to the UPI ID below and enter the amount to add virtual coins to your balance.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 space-y-4">
        <div className="rounded-lg bg-secondary p-4 flex items-center justify-between gap-4">
          <div className='flex flex-col'>
            <span className='text-sm text-muted-foreground'>Pay to this UPI ID:</span>
            <span className="text-lg font-mono text-primary">{UPI_ID}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={copyToClipboard}>
            <Copy className="h-5 w-5" />
          </Button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount you deposited</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter amount" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Confirming...' : 'I have paid'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
