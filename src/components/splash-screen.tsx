'use client';

import { GeneraliLogo } from './generali-logo';
import { cn } from '@/lib/utils';

interface SplashScreenProps {
  isVisible: boolean;
}

export function SplashScreen({ isVisible }: SplashScreenProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-[#c21B17] transition-opacity duration-500',
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
      <GeneraliLogo className="w-48 text-white" />
    </div>
  );
}
