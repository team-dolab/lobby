'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Button from '@/components/ui/Button';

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
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="CHECK-IN" subtitle="플레이어 유형 선택" />

      <div className="relative z-10 flex flex-col items-center page-enter">
        {/* Question */}
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-cyber-cyan text-3xl font-mono text-center mb-12 glow-cyan"
        >
          DO:LAB에 오신 적이 있나요?
        </motion.h2>

        {/* Options */}
        <div className="flex flex-col gap-6 w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleExistingPlayer}
            >
              <div className="flex flex-col items-center py-2">
                <span className="text-2xl mb-2">네, 왔었어요</span>
                <span className="text-xs opacity-70 normal-case tracking-normal">
                  기존 플레이어
                </span>
              </div>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleNewPlayer}
            >
              <div className="flex flex-col items-center py-2">
                <span className="text-2xl mb-2">아니요, 처음이에요</span>
                <span className="text-xs opacity-70 normal-case tracking-normal">
                  신규 플레이어
                </span>
              </div>
            </Button>
          </motion.div>
        </div>
      </div>

      <BackButton onClick={() => router.push('/')} label="메인으로" />
    </main>
  );
}
