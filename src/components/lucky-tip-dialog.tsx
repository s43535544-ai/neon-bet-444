'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { getLuckyTip } from '@/ai/flows/ai-powered-lucky-tip';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Skeleton } from './ui/skeleton';
import { RiskLevel } from '@/lib/types';
import { Separator } from './ui/separator';

interface LuckyTipDialogProps {
  currentMultiplier: number;
}

export function LuckyTipDialog({ currentMultiplier }: LuckyTipDialogProps) {
  const [open, setOpen] = useState(false);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [tip, setTip] = useState<{ suggestedCashOut: number; reasoning: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchLuckyTip = async () => {
    setLoading(true);
    setTip(null);
    try {
      const result = await getLuckyTip({ currentMultiplier, riskLevel });
      setTip(result);
    } catch (error) {
      console.error("Failed to get lucky tip:", error);
      // Handle error, maybe show a toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Sparkles className="h-4 w-4" />
          <span className="sr-only">Get Lucky Tip</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" /> AI Lucky Tip
          </DialogTitle>
          <DialogDescription>
            Get an AI-powered suggestion for when to cash out. This is not financial advice.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label className="font-semibold">Choose Your Risk Level</Label>
            <RadioGroup
              value={riskLevel}
              onValueChange={(value: RiskLevel) => setRiskLevel(value)}
              className="mt-2 grid grid-cols-3 gap-2"
            >
              <div>
                <RadioGroupItem value="low" id="low" className="peer sr-only" />
                <Label htmlFor="low" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                  Low
                </Label>
              </div>
              <div>
                <RadioGroupItem value="medium" id="medium" className="peer sr-only" />
                <Label htmlFor="medium" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                  Medium
                </Label>
              </div>
              <div>
                <RadioGroupItem value="high" id="high" className="peer sr-only" />
                <Label htmlFor="high" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                  High
                </Label>
              </div>
            </RadioGroup>
          </div>
          <Button onClick={fetchLuckyTip} disabled={loading} className="w-full">
            {loading ? 'Thinking...' : 'Get Tip'}
          </Button>

          {(loading || tip) && <Separator />}

          {loading && (
            <div className="space-y-4">
              <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-8 w-1/4" />
              </div>
              <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          )}

          {tip && (
            <div className="space-y-4 animate-in fade-in-50">
              <div>
                <h4 className="font-semibold text-muted-foreground">Suggested Cash Out</h4>
                <p className="text-3xl font-bold text-primary">{tip.suggestedCashOut.toFixed(2)}x</p>
              </div>
              <div>
                <h4 className="font-semibold text-muted-foreground">AI Reasoning</h4>
                <p className="text-sm">{tip.reasoning}</p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
