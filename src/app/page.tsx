import { Header } from '@/components/layout/header';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { AviatorGame } from '@/components/games/aviator-game';
import { MinesGame } from '@/components/games/mines-game';
import { Leaderboard } from '@/components/leaderboard';
import { TransactionHistory } from '@/components/transaction-history';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Tabs defaultValue="aviator" className="w-full">
          <div className="flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="aviator">Aviator</TabsTrigger>
              <TabsTrigger value="mines">Mines</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="aviator" className="mt-4">
            <AviatorGame />
          </TabsContent>
          <TabsContent value="mines" className="mt-4">
            <MinesGame />
          </TabsContent>
          <TabsContent value="activity" className="mt-4">
            <Card>
              <CardContent className="p-4">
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
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
