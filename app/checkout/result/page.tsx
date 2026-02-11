'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getRewardByRank } from '@/constants/rewards';
import { getPlayerRankFromGameResult } from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import ResultTable from '@/components/screens/ResultTable';
import Button from '@/components/ui/Button';

type ResultStatus = 'loading' | 'found' | 'not_found' | 'error';

export default function CheckoutResultPage() {
  const router = useRouter();
  const { checkoutState, currentPlayerNumber, currentGameSession, resetCheckoutState, setCheckoutState } = useAppStore();
  const [rank, setRank] = useState<number | null>(null);
  const [resultStatus, setResultStatus] = useState<ResultStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If no checkout data, redirect
  useEffect(() => {
    if (!checkoutState.participation || !checkoutState.user) {
      router.push('/checkout');
    }
  }, [checkoutState, router]);

  // 게임 결과에서 플레이어 순위 자동 조회
  useEffect(() => {
    const fetchRank = async () => {
      if (!currentGameSession || !currentPlayerNumber) {
        setResultStatus('error');
        setErrorMessage('게임 세션 정보가 없습니다.');
        return;
      }

      try {
        setResultStatus('loading');
        const playerRank = await getPlayerRankFromGameResult(
          currentGameSession.game_name,
          currentPlayerNumber
        );

        if (playerRank !== null) {
          setRank(playerRank);
          setCheckoutState({ rank: playerRank });
          setResultStatus('found');
        } else {
          setResultStatus('not_found');
        }
      } catch (err) {
        console.error('Failed to fetch rank:', err);
        setResultStatus('error');
        setErrorMessage('결과 조회 중 오류가 발생했습니다.');
      }
    };

    fetchRank();
  }, [currentGameSession, currentPlayerNumber]);

  if (!checkoutState.participation || !checkoutState.user) {
    return null;
  }

  const user = checkoutState.user;
  const reward = rank ? getRewardByRank(rank) : { exp: 0, credit: 0 };

  const handleEndTest = () => {
    resetCheckoutState();
    router.push('/');
  };

  const handleGetBonusExp = () => {
    router.push('/checkout/survey');
  };

  const resultRows = rank
    ? [
        { label: '플레이어', value: user.nickname || '-', color: 'orange' as const },
        { label: '플레이어 번호', value: `P${currentPlayerNumber}` },
        { label: '등수', value: `${rank}등`, highlight: true, color: 'orange' as const },
        { label: '획득 경험치', value: `+${reward.exp} EXP`, color: 'green' as const },
        { label: '획득 크레딧', value: `+${reward.credit} CR`, color: 'orange' as const },
      ]
    : [];

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | LOGOUT_TERMINAL" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {/* Loading State */}
        {resultStatus === 'loading' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="w-16 h-16 border-4 border-lab-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-lab-gray font-main">결과 조회 중...</p>
          </motion.div>
        )}

        {/* Result Found */}
        {resultStatus === 'found' && rank && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full mb-8"
            >
              <ResultTable rows={resultRows} title="GAME RESULT" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 3.5 }}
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
                  <span className="text-xs opacity-70 mt-1">소요 시간: 약 10초</span>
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

        {/* Result Not Found */}
        {resultStatus === 'not_found' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div
              className="w-24 h-24 flex items-center justify-center border-4 border-lab-orange rounded-full mb-6 mx-auto"
              style={{ boxShadow: '0 0 30px rgba(255, 79, 0, 0.3)' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-lab-orange"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            <h2 className="text-lab-orange text-2xl font-heading uppercase mb-4">
              WAITING FOR RESULT
            </h2>
            <p className="text-lab-gray font-main text-sm mb-2">
              {user.nickname || '-'}님 (P{currentPlayerNumber})
            </p>
            <p className="text-lab-gray font-main text-sm mb-8">
              아직 게임 결과가 입력되지 않았습니다.
            </p>
            <p className="text-lab-gray font-main text-xs mb-8">
              관리자가 결과를 입력한 후 다시 시도해주세요.
            </p>

            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleEndTest}
            >
              메인으로 돌아가기
            </Button>
          </motion.div>
        )}

        {/* Error State */}
        {resultStatus === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div
              className="w-24 h-24 flex items-center justify-center border-4 border-red-500 rounded-full mb-6 mx-auto"
              style={{ boxShadow: '0 0 30px rgba(239, 68, 68, 0.5)' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            <h2 className="text-red-500 text-2xl font-heading uppercase mb-4">ERROR</h2>
            <p className="text-lab-gray font-main text-sm mb-8">
              {errorMessage || '알 수 없는 오류가 발생했습니다.'}
            </p>

            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleEndTest}
            >
              메인으로 돌아가기
            </Button>
          </motion.div>
        )}
      </div>
    </main>
  );
}
