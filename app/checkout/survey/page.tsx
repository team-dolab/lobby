'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { checkOut, updateUserStats } from '@/lib/supabase';
import { getRewardByRank, SURVEY_BONUS_EXP } from '@/constants/rewards';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Button from '@/components/ui/Button';
import SliderBar from '@/components/ui/SliderBar';
import MvpGrid from '@/components/ui/MvpGrid';
import Modal from '@/components/ui/Modal';

export default function CheckoutSurveyPage() {
  const router = useRouter();
  const { checkoutState, currentPlayerNumber, resetCheckoutState } = useAppStore();
  const [satisfaction, setSatisfaction] = useState<number | null>(null);
  const [recommendation, setRecommendation] = useState<number | null>(null);
  const [mvpVote, setMvpVote] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [totalReward, setTotalReward] = useState({ exp: 0, credit: 0 });

  // Redirect if no data or rank
  useEffect(() => {
    if (!checkoutState.participation || !checkoutState.user || !checkoutState.rank) {
      router.push('/checkout');
    }
  }, [checkoutState, router]);

  if (!checkoutState.participation || !checkoutState.user || !checkoutState.rank) {
    return null;
  }

  const user = checkoutState.user;
  const participation = checkoutState.participation;
  const rank = checkoutState.rank;

  // Check if all fields are filled
  const isFormComplete = satisfaction !== null && recommendation !== null && mvpVote !== null;

  const handleSubmit = async () => {
    if (!isFormComplete) return;

    setIsLoading(true);
    setError(null);

    try {
      const reward = getRewardByRank(rank);

      // Check out with survey data
      await checkOut(participation.id, rank, {
        satisfaction,
        recommendation,
        mvpVote: mvpVote || undefined,
      });

      // Update user stats
      const totalExp = reward.exp + SURVEY_BONUS_EXP;
      await updateUserStats(user.id, totalExp, reward.credit);

      setTotalReward({ exp: totalExp, credit: reward.credit });
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Survey submit error:', err);
      setError('설문 제출 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = () => {
    setShowSuccessModal(false);
    resetCheckoutState();
    router.push('/');
  };

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden py-20">
      <Scanlines />
      <HudOverlay title="DO:LAB | LOGOUT_TERMINAL" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-2xl w-full px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
            Quick Survey
          </h2>
          <p className="text-lab-gray text-sm font-main">
            설문조사 참여 시 +20 EXP 보너스!
          </p>
        </motion.div>

        {/* Survey Form - Single Page */}
        <div className="w-full space-y-8">
          {/* MVP Vote */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="tech-box"
          >
            <h3 className="text-lab-orange text-lg font-heading uppercase tracking-wider mb-4">
              MVP 투표
            </h3>
            <p className="text-lab-gray text-sm font-main mb-4">
              오늘 가장 인상깊었던 플레이어는?
            </p>
            <MvpGrid
              selectedPlayer={mvpVote}
              onSelect={setMvpVote}
              currentPlayerNumber={currentPlayerNumber || undefined}
            />
          </motion.div>

          {/* Satisfaction */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="tech-box"
          >
            <h3 className="text-lab-orange text-lg font-heading uppercase tracking-wider mb-4">
              만족도
            </h3>
            <p className="text-lab-gray text-sm font-main mb-4">
              오늘 게임은 어떠셨나요? (0-10)
            </p>
            <SliderBar
              value={satisfaction ?? 5}
              min={0}
              max={10}
              onChange={setSatisfaction}
            />
          </motion.div>

          {/* Recommendation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="tech-box"
          >
            <h3 className="text-lab-orange text-lg font-heading uppercase tracking-wider mb-4">
              추천도
            </h3>
            <p className="text-lab-gray text-sm font-main mb-4">
              DO:LAB을 친구에게 추천하시겠어요? (0-10)
            </p>
            <SliderBar
              value={recommendation ?? 5}
              min={0}
              max={10}
              onChange={setRecommendation}
            />
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleSubmit}
              disabled={!isFormComplete || isLoading}
            >
              {isLoading ? '제출 중...' : '완료'}
            </Button>
            {!isFormComplete && (
              <p className="text-lab-gray text-xs text-center mt-2">
                모든 항목을 입력해주세요
              </p>
            )}
          </motion.div>
        </div>
      </div>

      <BackButton onClick={() => router.push('/checkout/result')} />

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={() => setError(null)}
        title="오류"
        actions={[{ label: '확인', onClick: () => setError(null) }]}
      >
        <p>{error}</p>
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        title="완료!"
        hideCloseButton
        actions={[{ label: '확인', variant: 'success', onClick: handleComplete }]}
      >
        <div className="text-center">
          <p className="mb-4">설문조사 참여 감사합니다!</p>
          <div className="py-4 space-y-2">
            <p className="text-green-500 text-2xl font-tech">
              +{totalReward.exp} EXP
            </p>
            <p className="text-lab-orange text-xl font-tech">
              +{totalReward.credit} CR
            </p>
          </div>
          <p className="text-sm text-lab-gray mt-4">
            다음에 또 만나요, {user.nickname || '-'}님!
          </p>
        </div>
      </Modal>
    </main>
  );
}
