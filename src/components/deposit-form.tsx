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
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import Image from 'next/image';

const depositSchema = z.object({
  amount: z.coerce
    .number()
    .min(100, 'Minimum deposit amount is ₹100.')
    .max(100000, 'You cannot deposit more than ₹100,000 at a time.'),
});

type DepositFormValues = z.infer<typeof depositSchema>;

const UPI_ID = '6388392917@ybl';
const PAYEE_NAME = 'neon bet 44';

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
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${data.amount}&cu=INR&tn=Deposit for neon bet 44`;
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
              Choose a payment method and enter an amount.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 space-y-4">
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
              <Tabs defaultValue="upi" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upi">Pay via UPI ID</TabsTrigger>
                  <TabsTrigger value="qr">Pay with QR Code</TabsTrigger>
                </TabsList>
                <TabsContent value="upi">
                  <div className="rounded-lg bg-secondary p-4 flex items-center justify-between gap-4 mt-4">
                    <div className='flex flex-col'>
                      <span className='text-sm text-muted-foreground'>Pay to this UPI ID:</span>
                      <span className="text-lg font-mono text-primary">{UPI_ID}</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={copyToClipboard}>
                      <Copy className="h-5 w-5" />
                    </Button>
                  </div>
                  <Button type="submit" className="w-full mt-4" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Processing...' : 'Pay via UPI'}
                  </Button>
                </TabsContent>
                <TabsContent value="qr">
                   <div className="rounded-lg bg-white p-4 flex flex-col items-center justify-center gap-4 mt-4">
                      <Image 
                        src="/phonepe-qr.jpg" 
                        alt="PhonePe QR Code for payment" 
                        width={250} 
                        height={250}
                        className="rounded-md"
                      />
                      <p className='text-sm text-center text-black'>Scan this QR with any UPI app.</p>
                      <Button onClick={() => setShowConfirmation(true)} className="w-full">
                          I have paid
                      </Button>
                    </div>
                </TabsContent>
              </Tabs>
            </form>
          </Form>
        </CardContent>
      </Card>
      <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Your Deposit</AlertDialogTitle>
            <AlertDialogDescription>
              Have you completed the payment of ₹{form.getValues('amount').toLocaleString()}? Please confirm to submit your deposit for review.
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
