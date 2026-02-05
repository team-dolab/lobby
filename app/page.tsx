'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { isNfcSupported } from '@/lib/nfc';
import { isOnline, addNetworkListener } from '@/lib/offline';
import Scanlines from '@/components/layout/Scanlines';

export default function HomePage() {
  const router = useRouter();
  const { mode, setIsOnline, setNfcSupported } = useAppStore();

  // Initialize app state
  useEffect(() => {
    // Check NFC support
    setNfcSupported(isNfcSupported());

    // Check online status
    setIsOnline(isOnline());

    // Listen for network changes
    const removeListener = addNetworkListener(
      () => setIsOnline(true),
      () => setIsOnline(false)
    );

    return () => removeListener();
  }, [setIsOnline, setNfcSupported]);

  // Navigate based on mode
  const handleStart = () => {
    if (mode === 'checkin') {
      router.push('/checkin/select');
    } else {
      router.push('/checkout');
    }
  };

  // Navigate to admin
  const handleAdmin = () => {
    router.push('/admin');
  };

  return (
    <main
      className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden cursor-pointer"
      onClick={handleStart}
    >
      <Scanlines />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Hexagon Logo with breathing animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-12"
        >
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
              opacity: [1, 0.9, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative"
          >
            {/* Hexagon shape */}
            <div
              className="w-48 h-56 flex items-center justify-center"
              style={{
                background: '#FF4F00',
                clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              }}
            >
              <span className="text-white text-4xl font-heading font-bold tracking-wider">
                DO:LAB
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Touch to access text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-lab-gray text-lg font-heading uppercase tracking-widest"
        >
          Touch screen to access
        </motion.p>

        {/* Admin button - positioned at bottom */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          onClick={(e) => {
            e.stopPropagation();
            handleAdmin();
          }}
          className="absolute bottom-[-150px] text-lab-gray font-main text-sm underline
                     hover:text-lab-orange transition-colors"
        >
          관리자 설정
        </motion.button>
      </div>

      {/* Decorative corners - Orange */}
      <div className="fixed top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-lab-orange opacity-50" />
      <div className="fixed top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-lab-orange opacity-50" />
      <div className="fixed bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-lab-orange opacity-50" />
      <div className="fixed bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-lab-orange opacity-50" />
    </main>
  );
}
