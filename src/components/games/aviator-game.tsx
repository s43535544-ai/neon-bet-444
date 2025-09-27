'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PlaneTakeoff, IndianRupee, History } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { LuckyTipDialog } from '../lucky-tip-dialog';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Badge } from '../ui/badge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/carousel';

type GamePhase = 'BETTING' | 'PLAYING' | 'CRASHED';

const NEXT_ROUND_TIMER = 7;
const MAX_HISTORY_COUNT = 8;

export function AviatorGame() {
  const { balance, addTransaction } = useWallet();
  const [bet, setBet] = useState(100);
  const [multiplier, setMultiplier] = useState(1.0);
  const [multiplierHistory, setMultiplierHistory] = useState<number[]>([]);

  // Game state
  const [gamePhase, setGamePhase] = useState<GamePhase>('BETTING');
  const [timeToNextRound, setTimeToNextRound] = useState(NEXT_ROUND_TIMER);

  // Player state
  const [hasPlacedBet, setHasPlacedBet] = useState(false);
  const [canCashOut, setCanCashOut] = useState(false);

  const gameInterval = useRef<NodeJS.Timeout | null>(null);
  const roundTimerInterval = useRef<NodeJS.Timeout | null>(null);
  const crashPoint = useRef(1.0);

  const startNewRound = useCallback(() => {
    setGamePhase('BETTING');
    setHasPlacedBet(false);
    setCanCashOut(false);
    setMultiplier(1.0);
    setTimeToNextRound(NEXT_ROUND_TIMER);

    roundTimerInterval.current = setInterval(() => {
      setTimeToNextRound((prev) => {
        if (prev <= 1) {
          if (roundTimerInterval.current)
            clearInterval(roundTimerInterval.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const startGame = useCallback(() => {
    if (roundTimerInterval.current) clearInterval(roundTimerInterval.current);
    setGamePhase('PLAYING');
    if (hasPlacedBet) {
      setCanCashOut(true);
      addTransaction({ game: 'Aviator', type: 'Loss', amount: bet });
    }
    // Realistic crash point generation
    const u = Math.random();
    // This formula gives a distribution where lower multipliers are more common.
    // 99% of crashes will be below 100x. 1% chance of a high multiplier.
    crashPoint.current = 1 / (1 - Math.pow(u, 1 / 0.99));
    
    // Clamp at a reasonable max, e.g. 1000x for sanity.
    crashPoint.current = Math.max(1.01, Math.min(crashPoint.current, 1000));


    gameInterval.current = setInterval(() => {
      setMultiplier((prevMultiplier) => {
        const increment = 0.01 + prevMultiplier / 500;
        const newMultiplier = prevMultiplier + increment;

        if (newMultiplier >= crashPoint.current) {
          if (gameInterval.current) clearInterval(gameInterval.current);
          setMultiplierHistory((prev) =>
            [crashPoint.current, ...prev].slice(0, MAX_HISTORY_COUNT)
          );
          setGamePhase('CRASHED');
          setCanCashOut(false);
          setTimeout(startNewRound, 3000);
          return crashPoint.current;
        }
        return newMultiplier;
      });
    }, 50);
  }, [hasPlacedBet, bet, addTransaction, startNewRound]);

  const placeBet = () => {
    if (gamePhase !== 'BETTING' || hasPlacedBet || balance < bet) {
      return;
    }
    setHasPlacedBet(true);
  };

  const cancelBet = () => {
    if (gamePhase === 'BETTING' && hasPlacedBet) {
      setHasPlacedBet(false);
    }
  };

  const cashOut = useCallback(() => {
    if (!canCashOut) return;

    addTransaction({
      game: 'Aviator',
      type: 'Win',
      amount: bet * multiplier,
    });
    setCanCashOut(false);
  }, [bet, multiplier, addTransaction, canCashOut]);

  // Effect to start game when timer finishes
  useEffect(() => {
    if (timeToNextRound === 0 && gamePhase === 'BETTING') {
      startGame();
    }
  }, [timeToNextRound, gamePhase, startGame]);

  // Start the first round on mount
  useEffect(() => {
    // Prefill with some random data
    setMultiplierHistory(
        Array.from({length: MAX_HISTORY_COUNT}, () => 1 + Math.random() * 4)
    );
    startNewRound();
    return () => {
      if (gameInterval.current) clearInterval(gameInterval.current);
      if (roundTimerInterval.current) clearInterval(roundTimerInterval.current);
    };
  }, [startNewRound]);

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        if (canCashOut) {
          cashOut();
        } else if (gamePhase === 'BETTING' && !hasPlacedBet) {
          placeBet();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gamePhase, canCashOut, cashOut, hasPlacedBet]);

  const getButtonState = () => {
    if (gamePhase === 'BETTING') {
      if (hasPlacedBet) {
        return {
          text: 'Cancel Bet',
          onClick: cancelBet,
          disabled: false,
          variant: 'destructive',
        };
      }
      return {
        text: 'Place Bet',
        onClick: placeBet,
        disabled: hasPlacedBet || balance < bet,
        variant: 'default',
      };
    }

    if (canCashOut) {
      return {
        text: `Cash Out ₹${(bet * multiplier).toFixed(0)}`,
        onClick: cashOut,
        disabled: false,
        variant: 'accent',
      };
    }

    return {
      text: 'Waiting for next round...',
      onClick: () => {},
      disabled: true,
      variant: 'secondary',
    };
  };

  const buttonState = getButtonState();

  const getDisplayState = () => {
    if (gamePhase === 'CRASHED') {
      return {
        color: 'text-destructive',
        text: `Crashed @ ${multiplier.toFixed(2)}x`,
      };
    }
    if (!canCashOut && hasPlacedBet) {
        return { color: 'text-green-500', text: `You Won ₹${(bet * crashPoint.current).toFixed(0)}!` };
    }
    return { color: 'text-primary/50', text: `${multiplier.toFixed(2)}x` };
  };

  const displayState = getDisplayState();

  const getMultiplierColor = (m: number) => {
    if (m < 1.5) return 'text-destructive-foreground';
    if (m < 2) return 'text-primary-foreground';
    return 'text-green-400';
  };
  
  const getMultiplierBgColor = (m: number) => {
    if (m < 1.5) return 'bg-destructive/80';
    if (m < 2) return 'bg-primary/80';
    return 'bg-green-500/20';
  };

  const historyChartData = multiplierHistory
    .slice()
    .reverse()
    .map((value, index) => ({ name: `R${index + 1}`, value }));

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle>Aviator</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 space-y-2">
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <History className='h-4 w-4' />
                <span>Recent Multipliers</span>
            </div>
            <div className="flex gap-2 items-center">
                <Carousel
                    opts={{
                        align: "start",
                        loop: false,
                    }}
                    className="w-full max-w-[calc(100%-4rem)]"
                    >
                    <CarouselContent>
                        {multiplierHistory.map((m, i) => (
                        <CarouselItem key={i} className="basis-auto">
                            <Badge variant="outline" className={cn("text-sm", getMultiplierBgColor(m))}>
                                <span className={getMultiplierColor(m)}>{m.toFixed(2)}x</span>
                            </Badge>
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
            </div>
        </div>
        <div className="relative mb-4 h-64 w-full rounded-lg bg-secondary/50 overflow-hidden">
          {gamePhase === 'BETTING' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <p className="text-lg font-medium">Next round starting in...</p>
              <p className="text-5xl font-bold">{timeToNextRound}</p>
              <Progress
                value={
                  ((NEXT_ROUND_TIMER - timeToNextRound) / NEXT_ROUND_TIMER) * 100
                }
                className="w-1/2 mt-4"
              />
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center">
            <h2
              className={cn(
                'text-5xl md:text-7xl font-bold transition-colors',
                displayState.color
              )}
            >
              {displayState.text}
            </h2>
          </div>

          {gamePhase === 'PLAYING' && (
            <PlaneTakeoff
              className="absolute h-8 w-8 text-primary transition-all duration-100 ease-in-out"
              style={{
                bottom: `${Math.min(90, (multiplier / 10) * 100)}%`,
                left: `${Math.min(90, (multiplier / 10) * 100)}%`,
                transform: `rotate(${Math.min(20, multiplier * 2 - 2)}deg)`,
              }}
            />
          )}

          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0 opacity-10">
            <LineChart
              data={historyChartData}
              margin={{ top: 20, right: 20, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}x`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                itemStyle={{ color: 'hsl(var(--primary))' }}
              />
              <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-2">
            <div className="relative w-full">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="number"
                value={bet}
                onChange={(e) =>
                  setBet(Math.max(1, parseInt(e.target.value) || 1))
                }
                disabled={gamePhase !== 'BETTING' || hasPlacedBet}
                className="pl-8 text-lg"
              />
            </div>
            <LuckyTipDialog currentMultiplier={multiplier} />
          </div>

          <Button
            onClick={buttonState.onClick}
            disabled={buttonState.disabled}
            className={cn(
              'w-full text-lg py-6',
              buttonState.variant === 'accent' && 'bg-accent hover:bg-accent/90'
            )}
            variant={
              buttonState.variant as 'default' | 'destructive' | 'secondary'
            }
          >
            {buttonState.text}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

    