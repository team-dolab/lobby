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
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 229, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 229, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-8"
        >
          <h1
            className="text-7xl font-mono text-cyber-cyan tracking-widest"
            style={{
              textShadow: '0 0 20px rgba(0, 229, 255, 0.8), 0 0 40px rgba(0, 229, 255, 0.4)',
            }}
          >
            DO:LAB
          </h1>
          <motion.div
            className="h-1 bg-cyber-cyan mt-2"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          />
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-cyber-gray-light text-xl font-mono mb-12 tracking-wider"
        >
          GAME CHECK-IN SYSTEM
        </motion.p>

        {/* Mode indicator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          className="mb-8 px-6 py-3 border-2 border-cyber-gray bg-cyber-dark"
        >
          <span className="text-cyber-gray-light font-mono text-sm mr-2">CURRENT MODE:</span>
          <span
            className={`font-mono text-lg uppercase ${
              mode === 'checkin' ? 'text-cyber-green glow-green' : 'text-cyber-orange'
            }`}
            style={{
              textShadow:
                mode === 'checkin'
                  ? '0 0 10px rgba(0, 255, 135, 0.8)'
                  : '0 0 10px rgba(255, 102, 0, 0.8)',
            }}
          >
            {mode === 'checkin' ? '입장 (CHECK-IN)' : '퇴장 (CHECK-OUT)'}
          </span>
        </motion.div>

        {/* Start button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStart}
          className="px-16 py-6 border-2 border-cyber-cyan text-cyber-cyan
                     font-mono text-2xl uppercase tracking-wider
                     hover:bg-cyber-cyan hover:text-cyber-black
                     transition-all duration-200"
          style={{
            clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))',
            boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)',
          }}
        >
          시작하기
        </motion.button>

        {/* Admin button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          onClick={handleAdmin}
          className="mt-8 text-cyber-gray-light font-mono text-sm underline
                     hover:text-cyber-cyan transition-colors"
        >
          관리자 설정
        </motion.button>
      </div>

      {/* Decorative corners */}
      <div className="fixed top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-cyber-cyan opacity-50" />
      <div className="fixed top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-cyber-cyan opacity-50" />
      <div className="fixed bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-cyber-cyan opacity-50" />
      <div className="fixed bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-cyber-cyan opacity-50" />
    </main>
  );
}
