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

const depositSchema = z.object({
  amount: z.coerce
    .number()
    .min(1, 'Deposit amount must be at least 1.')
    .max(100000, 'You cannot deposit more than 100,000 at a time.'),
});

type DepositFormValues = z.infer<typeof depositSchema>;

export function DepositForm() {
  const { addTransaction } = useWallet();
  const { toast } = useToast();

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
        title: 'Deposit Successful',
        description: `You've added ${data.amount.toLocaleString()} coins to your wallet.`,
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

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="p-0 mb-4">
        <CardTitle className='text-2xl font-bold text-center font-headline'>Add Funds</CardTitle>
        <CardDescription className='text-center'>
            Add virtual coins to your balance.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter amount" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Depositing...' : 'Deposit'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
