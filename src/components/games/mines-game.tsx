'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Bomb, Diamond, IndianRupee } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';

const GRID_SIZE = 25;

interface Tile {
  isMine: boolean;
  isRevealed: boolean;
}

export function MinesGame() {
  const { balance, addTransaction } = useWallet();
  const { toast } = useToast();
  const [grid, setGrid] = useState<Tile[]>([]);
  const [bet, setBet] = useState(100);
  const [mines, setMines] = useState(5);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'lost'>('idle');
  const [safeTilesFound, setSafeTilesFound] = useState(0);

  const calculateMultiplier = (tilesFound: number) => {
    if (tilesFound === 0) return 1;
    let multiplier = 1;
    for (let i = 0; i < tilesFound; i++) {
      multiplier *= GRID_SIZE / (GRID_SIZE - mines - i);
    }
    return multiplier;
  };

  const currentMultiplier = calculateMultiplier(safeTilesFound);
  const currentWinnings = bet * currentMultiplier;

  const startGame = useCallback(() => {
    if (balance < bet) {
      toast({ title: 'Not enough balance', variant: 'destructive' });
      return;
    }
    setGameState('playing');
    setSafeTilesFound(0);

    const newGrid = Array.from({ length: GRID_SIZE }, () => ({ isMine: false, isRevealed: false }));
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const index = Math.floor(Math.random() * GRID_SIZE);
      if (!newGrid[index].isMine) {
        newGrid[index].isMine = true;
        minesPlaced++;
      }
    }
    setGrid(newGrid);
  }, [bet, mines, balance, toast]);

  const handleTileClick = (index: number) => {
    if (gameState !== 'playing' || grid[index].isRevealed) return;

    const newGrid = [...grid];
    newGrid[index].isRevealed = true;

    if (grid[index].isMine) {
      setGameState('lost');
      addTransaction({ game: 'Mines', type: 'Loss', amount: bet });
      toast({ title: 'You hit a mine!', description: 'Better luck next time.', variant: 'destructive' });
      // Reveal all mines
      const finalGrid = newGrid.map(tile => ({ ...tile, isRevealed: tile.isMine ? true : tile.isRevealed }));
      setGrid(finalGrid);
    } else {
      setSafeTilesFound((prev) => prev + 1);
      setGrid(newGrid);
    }
  };

  const cashOut = () => {
    if (gameState !== 'playing' || safeTilesFound === 0) return;
    addTransaction({ game: 'Mines', type: 'Win', amount: currentWinnings });
    setGameState('idle');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mines</CardTitle>
      </CardHeader>
      <CardContent className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 flex flex-col gap-4">
          <div>
            <Label htmlFor="bet-amount">Bet Amount</Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="bet-amount"
                type="number"
                value={bet}
                onChange={(e) => setBet(Math.max(1, parseInt(e.target.value) || 1))}
                disabled={gameState === 'playing'}
                className="pl-8"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="mines-count">Mines ({mines})</Label>
            <Slider
              id="mines-count"
              min={1}
              max={24}
              step={1}
              value={[mines]}
              onValueChange={(value) => setMines(value[0])}
              disabled={gameState === 'playing'}
            />
          </div>
          {gameState === 'idle' || gameState === 'lost' ? (
            <Button onClick={startGame} disabled={balance < bet} className="w-full py-6 text-lg">
              {gameState === 'lost' ? 'Play Again' : 'Start Game'}
            </Button>
          ) : (
            <Button onClick={cashOut} disabled={safeTilesFound === 0} className="w-full py-6 text-lg bg-accent hover:bg-accent/90">
              Cash Out (₹{currentWinnings.toFixed(2)})
            </Button>
          )}
          {gameState === 'playing' && (
            <div className='text-center space-y-1'>
                <p className='text-sm text-muted-foreground'>Current Multiplier</p>
                <p className='text-2xl font-bold text-primary'>{currentMultiplier.toFixed(2)}x</p>
            </div>
          )}
        </div>
        <div className="md:col-span-2 grid grid-cols-5 gap-2 aspect-square">
          {Array.from({ length: GRID_SIZE }).map((_, i) => {
            const tile = grid[i];
            return (
              <button
                key={i}
                onClick={() => handleTileClick(i)}
                disabled={gameState !== 'playing' || tile?.isRevealed}
                className={cn(
                  "flex items-center justify-center rounded-md aspect-square transition-all duration-300",
                  "bg-secondary hover:bg-secondary/80 disabled:cursor-not-allowed",
                  tile?.isRevealed && !tile.isMine && "bg-primary/20 scale-95",
                  tile?.isRevealed && tile.isMine && "bg-destructive/80 scale-95 animate-pulse",
                  gameState === 'lost' && !tile?.isMine && "opacity-50"
                )}
              >
                {tile?.isRevealed && (
                  tile.isMine ? <Bomb className="h-6 w-6 text-white" /> : <Diamond className="h-6 w-6 text-primary" />
                )}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
