'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Rocket, Gamepad2, Wallet, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard/aviator', icon: Rocket, label: 'Aviator' },
  { href: '/dashboard/mines', icon: Gamepad2, label: 'Mines' },
  { href: '/dashboard/wallet', icon: Wallet, label: 'Wallet' },
];

export function BottomNavBar() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 border-t bg-background">
      <div className="grid h-full max-w-lg grid-cols-3 mx-auto font-medium">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'inline-flex flex-col items-center justify-center px-5 hover:bg-muted/50 group',
              pathname.startsWith(item.href)
                ? 'text-primary'
                : 'text-muted-foreground'
            )}
          >
            <item.icon className="w-5 h-5 mb-1" />
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
