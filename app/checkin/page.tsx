'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { nfcManager, isNfcSupported, formatNfcUid } from '@/lib/nfc';
import { getNfcCardByUid, checkIn, getActiveGameSession } from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import NfcWaiting from '@/components/screens/NfcWaiting';
import Modal from '@/components/ui/Modal';

export default function CheckinPage() {
  const router = useRouter();
  const {
    currentUser,
    currentGameSession,
    setCurrentPlayerNumber,
    setCurrentGameSession,
    resetCheckinState,
  } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [playerNumber, setPlayerNumber] = useState<number | null>(null);
  const successTimerRef = useRef<NodeJS.Timeout | null>(null);

  // If no user, redirect back
  useEffect(() => {
    if (!currentUser) {
      router.push('/checkin/select');
    }
  }, [currentUser, router]);

  // Load active game session
  useEffect(() => {
    const loadGameSession = async () => {
      try {
        const session = await getActiveGameSession();
        if (session) {
          setCurrentGameSession(session);
        } else {
          setError('현재 활성화된 게임이 없습니다. 관리자에게 문의해주세요.');
        }
      } catch (err) {
        console.error('Failed to load game session:', err);
      }
    };
    loadGameSession();
  }, [setCurrentGameSession]);

  // Start NFC scanning
  useEffect(() => {
    if (!isNfcSupported()) {
      return;
    }

    const handleNfcRead = async (uid: string) => {
      if (isLoadingRef.current || !currentUser || !currentGameSession) return;

      isLoadingRef.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const formattedUid = formatNfcUid(uid);
        const card = await getNfcCardByUid(formattedUid);

        if (!card) {
          setError('등록되지 않은 NFC 카드입니다. 관리자에게 문의해주세요.');
          isLoadingRef.current = false;
          setIsLoading(false);
          return;
        }

        // Check in the player
        await checkIn(currentGameSession.id, currentUser.id, card.player_number);

        setCurrentPlayerNumber(card.player_number);
        setPlayerNumber(card.player_number);
        setSuccess(true);

        // Reset and go home after success (with cleanup)
        successTimerRef.current = setTimeout(() => {
          resetCheckinState();
          router.push('/');
        }, 3000);
      } catch (err) {
        console.error('Check-in error:', err);
        setError('체크인 중 오류가 발생했습니다. 다시 시도해주세요.');
      } finally {
        isLoadingRef.current = false;
        setIsLoading(false);
      }
    };

    nfcManager.startScan(handleNfcRead, (err) => {
      console.error('NFC error:', err);
    });

    return () => {
      nfcManager.stopScan();
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, [currentUser, currentGameSession, setCurrentPlayerNumber, resetCheckinState, router]);

  if (!currentUser) {
    return null;
  }

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | REG_TERMINAL" />

      <div className="relative z-10 flex flex-col items-center page-enter">
        {/* User info */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <p className="text-lab-gray text-sm font-main mb-2">
            플레이어
          </p>
          <h2 className="text-lab-orange text-3xl font-heading uppercase mb-2">
            {currentUser.nickname || '-'}
          </h2>
          <p className="text-lab-gray text-sm font-tech">
            LV.{currentUser.level} | EXP: {currentUser.total_exp}
          </p>
        </motion.div>

        {/* NFC Waiting / Success */}
        {!success ? (
          <NfcWaiting
            message="TAG YOUR PLAYER CARD"
            subMessage={isLoading ? '처리 중...' : '게임 참가를 위해 카드를 태그하세요'}
          />
        ) : (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            {/* Success icon */}
            <div
              className="w-32 h-32 flex items-center justify-center border-4 border-green-500 rounded-full mb-6"
              style={{
                boxShadow: '0 0 30px rgba(34, 197, 94, 0.5)',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 text-green-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2 className="text-green-500 text-3xl font-heading uppercase mb-2">
              CHECK-IN COMPLETE
            </h2>
            <p className="text-lab-orange text-6xl font-tech mb-4">
              P{playerNumber}
            </p>
            <p className="text-lab-gray text-sm font-main">
              플레이어 {playerNumber}번으로 등록되었습니다
            </p>
          </motion.div>
        )}
      </div>

      {!success && (
        <BackButton onClick={() => router.push('/checkin/select')} />
      )}

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={() => setError(null)}
        title="오류"
        actions={[{ label: '확인', onClick: () => setError(null) }]}
      >
        <p>{error}</p>
      </Modal>
    </main>
  );
}
