import { Card, CardContent } from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Leaderboard } from '@/components/leaderboard';
import { TransactionHistory } from '@/components/transaction-history';

export default function ActivityPage() {
  return (
    <Card>
      <CardContent className="p-6 pt-6">
        <Tabs defaultValue="leaderboard">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="leaderboard" className="mt-4">
            <Leaderboard />
          </TabsContent>
          <TabsContent value="history" className="mt-4">
            <TransactionHistory />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
