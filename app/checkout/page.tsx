'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { nfcManager, isNfcSupported, formatNfcUid } from '@/lib/nfc';
import {
  getNfcCardByUid,
  getActiveGameSession,
  getParticipationByPlayerNumber,
  getUserById,
} from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import NfcWaiting from '@/components/screens/NfcWaiting';
import Modal from '@/components/ui/Modal';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    currentGameSession,
    setCurrentGameSession,
    setCurrentPlayerNumber,
    setCheckoutState,
  } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  // Load active game session
  useEffect(() => {
    const loadGameSession = async () => {
      try {
        const session = await getActiveGameSession();
        if (session) {
          setCurrentGameSession(session);
        } else {
          setError('현재 활성화된 게임이 없습니다.');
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
      if (isLoadingRef.current || !currentGameSession) return;

      isLoadingRef.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const formattedUid = formatNfcUid(uid);
        const card = await getNfcCardByUid(formattedUid);

        if (!card) {
          setError('등록되지 않은 NFC 카드입니다.');
          isLoadingRef.current = false;
          setIsLoading(false);
          return;
        }

        // Get participation record
        const participation = await getParticipationByPlayerNumber(
          currentGameSession.id,
          card.player_number
        );

        if (!participation) {
          setError('이 카드로 체크인된 기록이 없습니다.');
          isLoadingRef.current = false;
          setIsLoading(false);
          return;
        }

        // Get user info
        const user = await getUserById(participation.user_id);

        setCurrentPlayerNumber(card.player_number);
        setCheckoutState({ participation, user });

        // Navigate to terminal animation
        router.push('/checkout/terminal');
      } catch (err) {
        console.error('Checkout error:', err);
        setError('체크아웃 처리 중 오류가 발생했습니다.');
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
    };
  }, [currentGameSession, setCurrentPlayerNumber, setCheckoutState, router]);

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | LOGOUT_TERMINAL" />

      <div className="relative z-10 flex flex-col items-center page-enter">
        <NfcWaiting
          message="TAG YOUR PLAYER CARD"
          subMessage={isLoading ? '처리 중...' : '게임 종료를 위해 카드를 태그하세요'}
        />
      </div>

      <BackButton onClick={() => router.push('/')} label="메인으로" />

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
