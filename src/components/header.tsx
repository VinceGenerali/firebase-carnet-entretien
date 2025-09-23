'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Bell, History, Map, Menu } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import { GeneraliLogo } from './generali-logo';

const navItems = [
  { href: '/', label: 'Mes Véhicules', icon: Car },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/history', label: 'Historique', icon: History },
  { href: '/nearby-garages', label: 'Garages à proximité', icon: Map },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <GeneraliLogo className="h-6 text-primary" />
              <span className="text-xl font-bold tracking-tight font-headline text-primary">
                AutoConnect
              </span>
            </Link>
          </div>
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant={'ghost'}
                asChild
                className={cn(
                  'transition-colors duration-200 rounded-md px-4 py-2 text-sm font-medium',
                  pathname === item.href
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                    : 'hover:bg-accent'
                )}
              >
                <Link href={item.href} className="flex items-center space-x-2">
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              </Button>
            ))}
          </nav>
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Ouvrir le menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="flex flex-col space-y-4">
                  <Link href="/" className="flex items-center space-x-2">
                     <GeneraliLogo className="h-7 text-primary" />
                    <span className="text-xl font-bold tracking-tight font-headline">
                      AutoConnect
                    </span>
                  </Link>
                  <nav className="flex flex-col space-y-2 pt-4">
                    {navItems.map((item) => (
                       <SheetClose asChild key={item.href}>
                         <Link
                          href={item.href}
                          className={cn(
                            'flex items-center space-x-3 p-2 rounded-lg',
                            pathname === item.href
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-muted'
                          )}
                        >
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.label}</span>
                        </Link>
                       </SheetClose>
                    ))}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
