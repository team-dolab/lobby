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

type SurveyStep = 'satisfaction' | 'recommendation' | 'mvp' | 'complete';

export default function CheckoutSurveyPage() {
  const router = useRouter();
  const { checkoutState, currentPlayerNumber, resetCheckoutState } = useAppStore();
  const [step, setStep] = useState<SurveyStep>('satisfaction');
  const [satisfaction, setSatisfaction] = useState(3);
  const [recommendation, setRecommendation] = useState(5);
  const [mvpVote, setMvpVote] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [totalReward, setTotalReward] = useState({ exp: 0, credit: 0 });

  // Redirect if no data
  useEffect(() => {
    if (!checkoutState.participation || !checkoutState.user) {
      router.push('/checkout');
    }
  }, [checkoutState, router]);

  if (!checkoutState.participation || !checkoutState.user) {
    return null;
  }

  const user = checkoutState.user;
  const participation = checkoutState.participation;

  const handleNext = () => {
    switch (step) {
      case 'satisfaction':
        setStep('recommendation');
        break;
      case 'recommendation':
        setStep('mvp');
        break;
      case 'mvp':
        handleSubmit();
        break;
    }
  };

  const handleSkip = () => {
    if (step === 'mvp') {
      handleSubmit();
    } else {
      handleNext();
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Assume rank 1 for now (should be passed from result page)
      const rank = 1; // This should come from URL params or state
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
      setStep('complete');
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

  const satisfactionLabels = ['매우 불만족', '불만족', '보통', '만족', '매우 만족'];

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="SURVEY" subtitle="설문조사" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-2 mb-8"
        >
          {['satisfaction', 'recommendation', 'mvp'].map((s, i) => (
            <div
              key={s}
              className={`w-3 h-3 rounded-full ${
                step === s
                  ? 'bg-cyber-cyan'
                  : i < ['satisfaction', 'recommendation', 'mvp'].indexOf(step)
                  ? 'bg-cyber-green'
                  : 'bg-cyber-gray'
              }`}
            />
          ))}
        </motion.div>

        {/* Step content */}
        {step === 'satisfaction' && (
          <motion.div
            key="satisfaction"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <h2 className="text-cyber-cyan text-2xl font-mono text-center mb-2 glow-cyan">
              만족도
            </h2>
            <p className="text-cyber-gray-light text-sm font-mono text-center mb-8">
              오늘 게임은 어떠셨나요?
            </p>

            <SliderBar
              value={satisfaction}
              min={1}
              max={5}
              onChange={setSatisfaction}
              labels={satisfactionLabels}
            />
          </motion.div>
        )}

        {step === 'recommendation' && (
          <motion.div
            key="recommendation"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <h2 className="text-cyber-cyan text-2xl font-mono text-center mb-2 glow-cyan">
              추천도
            </h2>
            <p className="text-cyber-gray-light text-sm font-mono text-center mb-8">
              DO:LAB을 친구에게 추천하시겠어요?
            </p>

            <SliderBar
              value={recommendation}
              min={1}
              max={10}
              onChange={setRecommendation}
            />
          </motion.div>
        )}

        {step === 'mvp' && (
          <motion.div
            key="mvp"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <h2 className="text-cyber-cyan text-2xl font-mono text-center mb-2 glow-cyan">
              MVP 투표
            </h2>
            <p className="text-cyber-gray-light text-sm font-mono text-center mb-8">
              오늘 가장 인상깊었던 플레이어는?
            </p>

            <MvpGrid
              selectedPlayer={mvpVote}
              onSelect={setMvpVote}
              currentPlayerNumber={currentPlayerNumber || undefined}
            />
          </motion.div>
        )}

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full mt-8 space-y-3"
        >
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleNext}
            disabled={isLoading}
          >
            {step === 'mvp' ? '완료' : '다음'}
          </Button>

          {step === 'mvp' && (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={handleSkip}
              disabled={isLoading}
            >
              건너뛰기
            </Button>
          )}
        </motion.div>
      </div>

      <BackButton
        onClick={() => {
          switch (step) {
            case 'satisfaction':
              router.push('/checkout/result');
              break;
            case 'recommendation':
              setStep('satisfaction');
              break;
            case 'mvp':
              setStep('recommendation');
              break;
          }
        }}
      />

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
            <p className="text-cyber-green text-2xl font-mono glow-green">
              +{totalReward.exp} EXP
            </p>
            <p className="text-cyber-cyan text-xl font-mono">
              +{totalReward.credit} CR
            </p>
          </div>
          <p className="text-sm text-cyber-gray-light mt-4">
            다음에 또 만나요, {user.codename}님!
          </p>
        </div>
      </Modal>
    </main>
  );
}
