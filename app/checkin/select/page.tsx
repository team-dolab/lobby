'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';

export default function CheckinSelectPage() {
  const router = useRouter();
  const { setCheckinState, resetCheckinState } = useAppStore();

  const handleExistingPlayer = () => {
    resetCheckinState();
    setCheckinState({ isNewPlayer: false });
    router.push('/checkin/existing/code');
  };

  const handleNewPlayer = () => {
    resetCheckinState();
    setCheckinState({ isNewPlayer: true });
    router.push('/checkin/new/name');
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | REG_TERMINAL" />

      {/* Split Pane Layout */}
      <div className="flex h-screen">
        {/* Left Pane - Existing Player (Light) */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          onClick={handleExistingPlayer}
          className="flex-1 flex flex-col items-center justify-center bg-lab-bg cursor-pointer
                     hover:bg-gray-100 transition-colors duration-300"
        >
          <div className="text-center">
            {/* ID Card Icon */}
            <div className="mb-8">
              <i className="fa-solid fa-id-card text-8xl text-lab-dark"></i>
            </div>
            <h2 className="text-lab-dark text-3xl font-heading uppercase tracking-wider mb-4">
              Existing Player
            </h2>
            <p className="text-lab-gray text-sm font-main">
              기존 플레이어
            </p>
          </div>
        </motion.div>

        {/* Divider */}
        <div className="w-px bg-lab-border" />

        {/* Right Pane - New Player (Dark) */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          onClick={handleNewPlayer}
          className="flex-1 flex flex-col items-center justify-center bg-lab-dark cursor-pointer
                     hover:bg-gray-800 transition-colors duration-300"
        >
          <div className="text-center">
            {/* User Plus Icon */}
            <div className="mb-8">
              <i className="fa-solid fa-user-plus text-8xl text-white"></i>
            </div>
            <h2 className="text-white text-3xl font-heading uppercase tracking-wider mb-4">
              New Player
            </h2>
            <p className="text-gray-400 text-sm font-main">
              신규 플레이어
            </p>
          </div>
        </motion.div>
      </div>

      <BackButton onClick={() => router.push('/')} label="메인으로" />
    </main>
  );
}
