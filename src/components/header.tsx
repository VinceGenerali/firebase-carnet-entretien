'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Bell, History, Wrench, Map } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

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
              <Wrench className="w-7 h-7 text-primary" />
              <span className="text-xl font-bold tracking-tight font-headline">
                Gestionnaire MyRide
              </span>
            </Link>
          </div>
          <nav className="hidden md:flex items-center space-x-2 bg-muted p-1 rounded-lg">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? 'default' : 'ghost'}
                asChild
                className={cn(
                  'transition-colors duration-200',
                  pathname === item.href
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'hover:bg-background/80'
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
            {/* Le menu mobile pourrait être implémenté ici avec un composant Sheet */}
          </div>
        </div>
      </div>
    </header>
  );
}
