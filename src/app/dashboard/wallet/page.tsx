import { Card, CardContent } from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Leaderboard } from '@/components/leaderboard';
import { TransactionHistory } from '@/components/transaction-history';
import { DepositForm } from '@/components/deposit-form';
import { WithdrawForm } from '@/components/withdraw-form';

export default function WalletPage() {
  return (
    <Card>
      <CardContent className="p-6 pt-6">
        <Tabs defaultValue="history">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="deposit">Deposit</TabsTrigger>
            <TabsTrigger value="withdraw">Withdraw</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          </TabsList>
          <TabsContent value="history" className="mt-4">
            <TransactionHistory />
          </TabsContent>
          <TabsContent value="deposit" className="mt-4">
            <DepositForm />
          </TabsContent>
          <TabsContent value="withdraw" className="mt-4">
            <WithdrawForm />
          </TabsContent>
          <TabsContent value="leaderboard" className="mt-4">
            <Leaderboard />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
