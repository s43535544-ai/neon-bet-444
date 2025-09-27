'use client';

import React from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Coins, Gift, Rocket } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

export function Header() {
  const { balance, claimDailyBonus, isBonusAvailable } = useWallet();
  const { toast } = useToast();
  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');

  const handleBonusClaim = () => {
    const success = claimDailyBonus();
    if (success) {
       toast({
        title: "Daily Bonus Claimed!",
        description: "You've received 1,000 coins.",
        variant: "default",
      });
    } else {
       toast({
        title: "Bonus Not Available",
        description: "You can claim your daily bonus once every 24 hours.",
        variant: "destructive",
      });
    }
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2 font-semibold">
        <Rocket className="h-6 w-6 text-primary" />
        <span className="font-headline text-lg">Virtual Bet Lounge</span>
      </div>
      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium">
          <Coins className="h-4 w-4 text-primary" />
          <span>{Math.floor(balance).toLocaleString()}</span>
        </div>
        <Button size="sm" variant="outline" onClick={handleBonusClaim} disabled={!isBonusAvailable}>
          <Gift className="mr-2 h-4 w-4" />
          Daily Bonus
        </Button>
        <Avatar className="h-9 w-9">
          {userAvatar && (
            <AvatarImage 
              src={userAvatar.imageUrl} 
              alt={userAvatar.description} 
              data-ai-hint={userAvatar.imageHint}
            />
          )}
          <AvatarFallback>VBL</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
