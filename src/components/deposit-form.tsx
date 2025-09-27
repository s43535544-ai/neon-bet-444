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
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Copy, IndianRupee } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { sendDepositConfirmationEmail } from '@/ai/flows/send-deposit-confirmation-email';
import { useAuth } from '@/contexts/auth-context';

const depositSchema = z.object({
  amount: z.coerce
    .number()
    .min(1, 'Deposit amount must be at least 1.')
    .max(100000, 'You cannot deposit more than 100,000 at a time.'),
});

type DepositFormValues = z.infer<typeof depositSchema>;

const UPI_ID = '6388392917@ybl';
const PAYEE_NAME = 'Virtual Bet Lounge';

export function DepositForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [depositAmount, setDepositAmount] = useState(0);


  const form = useForm<DepositFormValues>({
    resolver: zodResolver(depositSchema),
    defaultValues: {
      amount: 100,
    },
  });

  const onSubmit = (data: DepositFormValues) => {
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${data.amount}&cu=INR&tn=Deposit for Virtual Bet Lounge`;
    setDepositAmount(data.amount);
    
    // Open the UPI link in a new tab
    window.open(upiUrl, '_blank');
    
    // Show confirmation dialog
    setShowConfirmation(true);
  };
  
  const handlePaymentConfirmation = async () => {
    if (!user) {
        toast({
            title: 'Error',
            description: 'You must be logged in to make a deposit.',
            variant: 'destructive',
        });
        return;
    }
    try {
      await sendDepositConfirmationEmail({
        userId: user.id,
        username: user.username,
        amount: depositAmount,
      });

      toast({
        title: 'Deposit Pending',
        description: 'Your deposit is being reviewed and will be credited to your account shortly.',
      });
      form.reset();
    } catch (error) {
      toast({
        title: 'Deposit Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
        setShowConfirmation(false);
        setDepositAmount(0);
    }
  };


  const copyToClipboard = () => {
    navigator.clipboard.writeText(UPI_ID).then(() => {
      setCopied(true);
      toast({ title: 'UPI ID Copied!' });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <Card className="border-none shadow-none">
        <CardHeader className="p-0 mb-6">
          <CardTitle className='text-2xl font-bold text-center font-headline'>Add Funds</CardTitle>
          <CardDescription className='text-center'>
              Enter an amount and pay via UPI.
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
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Processing...' : 'Pay via UPI'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Your Deposit</AlertDialogTitle>
            <AlertDialogDescription>
              Have you completed the payment of {depositAmount.toLocaleString()} coins via your UPI app? Please confirm to submit your deposit for review.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>I haven't paid</AlertDialogCancel>
            <AlertDialogAction onClick={handlePaymentConfirmation}>I have paid</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
