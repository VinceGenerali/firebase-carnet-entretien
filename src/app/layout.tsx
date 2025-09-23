'use client';

import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { Roboto } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { AppProvider } from '@/context/app-context';
import { Header } from '@/components/header';
import { SplashScreen } from '@/components/splash-screen';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
});

// Ne peut pas être `metadata` car nous utilisons 'use client'
// export const metadata: Metadata = {
//   title: 'Generali AutoConnect',
//   description: "Gérez l'entretien de votre véhicule en toute simplicité.",
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [showSplash, setShowSplash] = useState(true);
  const [contentVisible, setContentVisible] = useState(false);

  useEffect(() => {
    // Définir les métadonnées dynamiquement côté client
    document.title = 'Generali AutoConnect';
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
      descriptionMeta.setAttribute('content', "Gérez l'entretien de votre véhicule en toute simplicité.");
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = "Gérez l'entretien de votre véhicule en toute simplicité.";
      document.head.appendChild(meta);
    }
    
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);
  
  const onAnimationEnd = () => {
    if (!showSplash) {
      setContentVisible(true);
    }
  };

  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          'min-h-screen bg-background font-body antialiased',
          roboto.variable
        )}
      >
        <AppProvider>
           <div onAnimationEnd={onAnimationEnd}>
             <SplashScreen isVisible={showSplash} />
          </div>

          {contentVisible && (
            <div className={cn('relative flex min-h-screen flex-col', contentVisible ? 'fade-in' : 'opacity-0')}>
              <Header />
              <main className="flex-1">{children}</main>
            </div>
          )}
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
