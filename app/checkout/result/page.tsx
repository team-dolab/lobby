'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getRewardByRank } from '@/constants/rewards';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import ResultTable from '@/components/screens/ResultTable';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

export default function CheckoutResultPage() {
  const router = useRouter();
  const { checkoutState, currentPlayerNumber, resetCheckoutState } = useAppStore();
  const [rank, setRank] = useState(1);
  const [showRankModal, setShowRankModal] = useState(true);
  const [rankConfirmed, setRankConfirmed] = useState(false);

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
  const reward = getRewardByRank(rank);

  const handleRankConfirm = () => {
    setShowRankModal(false);
    setRankConfirmed(true);
  };

  const handleEndTest = () => {
    // 테스트 종료 - 설문 없이 바로 종료
    resetCheckoutState();
    router.push('/');
  };

  const handleGetBonusExp = () => {
    // 추가 경험치 획득 - 설문조사로 이동
    router.push('/checkout/survey');
  };

  const resultRows = [
    { label: '플레이어', value: user.codename, color: 'cyan' as const },
    { label: '플레이어 번호', value: `P${currentPlayerNumber}` },
    { label: '등수', value: `${rank}등`, highlight: true, color: 'yellow' as const },
    { label: '획득 경험치', value: `+${reward.exp} EXP`, color: 'green' as const },
    { label: '획득 크레딧', value: `+${reward.credit} CR`, color: 'cyan' as const },
  ];

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="RESULT" subtitle="게임 결과" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {rankConfirmed && (
          <>
            {/* Result Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full mb-8"
            >
              <ResultTable rows={resultRows} title="게임 결과" />
            </motion.div>

            {/* Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full space-y-4"
            >
              <Button
                variant="success"
                size="lg"
                fullWidth
                onClick={handleGetBonusExp}
              >
                <div className="flex flex-col items-center">
                  <span>추가 경험치 획득</span>
                  <span className="text-xs opacity-70 mt-1">+20 EXP (설문조사)</span>
                </div>
              </Button>

              <Button
                variant="secondary"
                size="md"
                fullWidth
                onClick={handleEndTest}
              >
                테스트 종료
              </Button>
            </motion.div>
          </>
        )}
      </div>

      {/* Rank Selection Modal */}
      <Modal
        isOpen={showRankModal}
        title="등수 입력"
        hideCloseButton
        actions={[
          { label: '확인', variant: 'primary', onClick: handleRankConfirm },
        ]}
      >
        <div className="text-center">
          <p className="mb-4 text-cyber-gray-light">
            {user.codename}님의 이번 게임 등수를 입력해주세요
          </p>

          {/* Rank selector */}
          <div className="flex items-center justify-center gap-4 my-6">
            <button
              onClick={() => setRank((r) => Math.max(1, r - 1))}
              className="w-12 h-12 border-2 border-cyber-cyan text-cyber-cyan
                         hover:bg-cyber-cyan hover:text-cyber-black
                         transition-colors text-2xl font-mono"
            >
              -
            </button>
            <div className="text-5xl font-mono text-cyber-yellow glow-yellow w-24 text-center">
              {rank}
            </div>
            <button
              onClick={() => setRank((r) => Math.min(12, r + 1))}
              className="w-12 h-12 border-2 border-cyber-cyan text-cyber-cyan
                         hover:bg-cyber-cyan hover:text-cyber-black
                         transition-colors text-2xl font-mono"
            >
              +
            </button>
          </div>

          {/* Reward preview */}
          <div className="text-sm text-cyber-gray-light">
            <p>
              보상: <span className="text-cyber-green">+{reward.exp} EXP</span>,{' '}
              <span className="text-cyber-cyan">+{reward.credit} CR</span>
            </p>
          </div>
        </div>
      </Modal>
    </main>
  );
}
