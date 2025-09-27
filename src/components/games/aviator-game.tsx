'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PlaneTakeoff, Sparkles } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { LuckyTipDialog } from '../lucky-tip-dialog';
import { cn } from '@/lib/utils';

type GameState = 'idle' | 'betting' | 'playing' | 'cashed_out' | 'crashed';

export function AviatorGame() {
  const { balance, addTransaction } = useWallet();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [bet, setBet] = useState(100);
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(1.0);
  
  const gameInterval = useRef<NodeJS.Timeout | null>(null);

  const startRound = () => {
    if (balance < bet) {
      // Not enough balance, maybe show a toast
      return;
    }
    setGameState('betting');
    setTimeout(() => {
      setGameState('playing');
      setMultiplier(1.0);
      const randomCrashPoint = Math.random() * 10 + 1.2; // Crash between 1.2x and 11.2x
      setCrashPoint(randomCrashPoint);
    }, 2000); // 2-second betting window
  };

  const cashOut = useCallback(() => {
    if (gameState !== 'playing') return;
    addTransaction({
      game: 'Aviator',
      type: 'Win',
      amount: bet * multiplier,
    });
    setGameState('cashed_out');
    if (gameInterval.current) {
      clearInterval(gameInterval.current);
    }
  }, [gameState, bet, multiplier, addTransaction]);

  useEffect(() => {
    if (gameState === 'playing') {
      gameInterval.current = setInterval(() => {
        setMultiplier((prev) => {
          const newMultiplier = prev + 0.01 + prev * 0.01; // Accelerating multiplier
          if (newMultiplier >= crashPoint) {
            setGameState('crashed');
            addTransaction({ game: 'Aviator', type: 'Loss', amount: bet });
            clearInterval(gameInterval.current!);
            return crashPoint;
          }
          return newMultiplier;
        });
      }, 50);
    }
    
    return () => {
      if (gameInterval.current) {
        clearInterval(gameInterval.current);
      }
    };
  }, [gameState, crashPoint, bet, addTransaction]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        if (gameState === 'playing') {
          cashOut();
        } else if (gameState === 'idle' || gameState === 'crashed' || gameState === 'cashed_out') {
          startRound();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameState, cashOut, startRound]);

  const resetGame = () => {
    setGameState('idle');
    setMultiplier(1.0);
  };
  
  const isBettingPhase = gameState === 'idle' || gameState === 'crashed' || gameState === 'cashed_out';

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle>Aviator</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4 h-64 w-full rounded-lg bg-secondary/50 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <h2 
              className={cn("text-5xl md:text-7xl font-bold transition-colors",
                gameState === 'playing' && 'text-primary/50',
                gameState === 'cashed_out' && 'text-green-500',
                gameState === 'crashed' && 'text-destructive',
              )}
            >
              {multiplier.toFixed(2)}x
            </h2>
          </div>
          {gameState === 'playing' && (
             <PlaneTakeoff
              className="absolute h-8 w-8 text-primary transition-all duration-1000 ease-out"
              style={{
                bottom: `${Math.min(90, (multiplier / 10) * 100)}%`,
                left: `${Math.min(90, (multiplier / 10) * 100)}%`,
              }}
            />
          )}
          {gameState === 'crashed' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
              <p className="text-3xl font-bold text-destructive">Flew Away!</p>
              <Button onClick={resetGame} className="mt-4">Play Again</Button>
            </div>
          )}
          {gameState === 'cashed_out' && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
              <p className="text-3xl font-bold text-green-500">You Won {(bet * multiplier).toFixed(0)}!</p>
              <Button onClick={resetGame} className="mt-4">Play Again</Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-2">
            <Input
              type="number"
              value={bet}
              onChange={(e) => setBet(Math.max(1, parseInt(e.target.value) || 1))}
              disabled={!isBettingPhase}
              className="text-lg"
            />
            <LuckyTipDialog currentMultiplier={multiplier} />
          </div>

          {isBettingPhase ? (
            <Button
              onClick={startRound}
              disabled={balance < bet || gameState === 'betting'}
              className="w-full text-lg py-6"
            >
              {gameState === 'betting' ? 'Starting...' : 'Place Bet'}
            </Button>
          ) : (
            <Button
              onClick={cashOut}
              disabled={gameState !== 'playing'}
              className="w-full text-lg py-6 bg-accent hover:bg-accent/90"
            >
              Cash Out
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
