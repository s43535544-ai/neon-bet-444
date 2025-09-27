'use client';
import {
  ChevronsLeft,
  Coins,
  Gamepad2,
  Github,
  Home,
  Menu,
  Plus,
  Rocket,
  Settings,
  Star,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSeparator,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';

const navItems = [
  { href: '/dashboard/aviator', icon: Rocket, label: 'Aviator' },
  { href: '/dashboard/mines', icon: Gamepad2, label: 'Mines' },
  { href: '/dashboard/activity', icon: User, label: 'Activity' },
];

export function SidebarNav() {
  const { user } = useAuth();
  const pathname = usePathname();

  return (
    <div className="hidden md:block">
      <Sidebar
        variant="sidebar"
        collapsible="icon"
        className="border-r"
      >
        <SidebarContent className="p-2">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    icon={<item.icon />}
                    tooltip={{
                      children: item.label,
                    }}
                  >
                    {item.label}
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </div>
  );
}
