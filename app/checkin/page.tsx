'use client';

import { useEffect, useState } from 'react';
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
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [playerNumber, setPlayerNumber] = useState<number | null>(null);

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
      if (isLoading || !currentUser || !currentGameSession) return;

      setIsLoading(true);
      setError(null);

      try {
        const formattedUid = formatNfcUid(uid);
        const card = await getNfcCardByUid(formattedUid);

        if (!card) {
          setError('등록되지 않은 NFC 카드입니다. 관리자에게 문의해주세요.');
          setIsLoading(false);
          return;
        }

        // Check in the player
        await checkIn(currentGameSession.id, currentUser.id, card.player_number);

        setCurrentPlayerNumber(card.player_number);
        setPlayerNumber(card.player_number);
        setSuccess(true);

        // Reset and go home after success
        setTimeout(() => {
          resetCheckinState();
          router.push('/');
        }, 3000);
      } catch (err) {
        console.error('Check-in error:', err);
        setError('체크인 중 오류가 발생했습니다. 다시 시도해주세요.');
      } finally {
        setIsLoading(false);
      }
    };

    nfcManager.startScan(handleNfcRead, (err) => {
      console.error('NFC error:', err);
    });

    return () => {
      nfcManager.stopScan();
    };
  }, [currentUser, currentGameSession, isLoading, setCurrentPlayerNumber, resetCheckinState, router]);

  if (!currentUser) {
    return null;
  }

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay
        title="CHECK-IN"
        subtitle={currentGameSession?.game_name || '게임 로딩 중...'}
      />

      <div className="relative z-10 flex flex-col items-center page-enter">
        {/* User info */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <p className="text-cyber-gray-light text-sm font-mono mb-2">
            플레이어
          </p>
          <h2 className="text-cyber-cyan text-3xl font-mono mb-2 glow-cyan">
            {currentUser.codename}
          </h2>
          <p className="text-cyber-gray-light text-sm font-mono">
            LV.{currentUser.level} | EXP: {currentUser.total_exp}
          </p>
        </motion.div>

        {/* NFC Waiting / Success */}
        {!success ? (
          <NfcWaiting
            message="NFC 카드를 태그해주세요"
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
              className="w-32 h-32 flex items-center justify-center border-4 border-cyber-green rounded-full mb-6"
              style={{
                boxShadow: '0 0 30px rgba(0, 255, 135, 0.5)',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 text-cyber-green"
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

            <h2 className="text-cyber-green text-3xl font-mono mb-2 glow-green">
              체크인 완료!
            </h2>
            <p className="text-cyber-yellow text-6xl font-mono glow-yellow mb-4">
              P{playerNumber}
            </p>
            <p className="text-cyber-gray-light text-sm font-mono">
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
