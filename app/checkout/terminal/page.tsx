'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import TerminalAnimation from '@/components/screens/TerminalAnimation';

export default function CheckoutTerminalPage() {
  const router = useRouter();
  const { checkoutState, currentPlayerNumber, currentGameSession } = useAppStore();
  const [isComplete, setIsComplete] = useState(false);

  // If no checkout data, redirect
  useEffect(() => {
    if (!checkoutState.participation || !checkoutState.user) {
      router.push('/checkout');
    }
  }, [checkoutState, router]);

  if (!checkoutState.participation || !checkoutState.user) {
    return null;
  }

  const user = checkoutState.user;
  const gameName = currentGameSession?.game_name || 'GAME';

  const terminalLines = [
    { text: 'INITIATING CHECKOUT SEQUENCE...', delay: 300 },
    { text: `PLAYER: ${user.codename}`, delay: 200 },
    { text: `PLAYER NUMBER: P${currentPlayerNumber}`, delay: 200 },
    { text: `GAME: ${gameName}`, delay: 200 },
    { text: '', delay: 100 },
    { text: 'LOADING PLAYER DATA...', delay: 400, type: 'highlight' as const },
    { text: `CURRENT LEVEL: ${user.level}`, delay: 200 },
    { text: `TOTAL EXP: ${user.total_exp}`, delay: 200 },
    { text: `TOTAL CREDITS: ${user.total_credit}`, delay: 200 },
    { text: '', delay: 100 },
    { text: 'CALCULATING GAME RESULTS...', delay: 500, type: 'highlight' as const },
    { text: 'SYNCING WITH SERVER...', delay: 400 },
    { text: 'CHECKOUT COMPLETE!', type: 'success' as const, delay: 300 },
    { text: '', delay: 100 },
    { text: 'LOADING RESULTS...', delay: 500 },
  ];

  const handleComplete = () => {
    setIsComplete(true);
    setTimeout(() => {
      router.push('/checkout/result');
    }, 500);
  };

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="PROCESSING" subtitle="데이터 처리 중..." />

      <div className="relative z-10 w-full max-w-2xl px-4 page-enter">
        <TerminalAnimation
          lines={terminalLines}
          onComplete={handleComplete}
          typingSpeed={25}
        />
      </div>
    </main>
  );
}
