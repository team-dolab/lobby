'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { verifyUserPin } from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Keypad from '@/components/ui/Keypad';
import CodeDisplay from '@/components/ui/CodeDisplay';
import Modal from '@/components/ui/Modal';

export default function ExistingPasswordPage() {
  const router = useRouter();
  const { currentUser, setCheckinState } = useAppStore();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  // If no user selected, redirect back
  if (!currentUser) {
    router.push('/checkin/existing/code');
    return null;
  }

  const handleKeyPress = (key: string) => {
    if (password.length < 4) {
      setPassword((prev) => prev + key);
    }
  };

  const handleDelete = () => {
    setPassword((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPassword('');
  };

  const handleSubmit = async () => {
    if (password.length !== 4) return;

    setIsLoading(true);
    setError(null);

    try {
      const isValid = await verifyUserPin(currentUser.id, password);

      if (!isValid) {
        setAttempts((prev) => prev + 1);
        if (attempts >= 2) {
          setError('비밀번호를 3회 틀렸습니다. 처음부터 다시 시도해주세요.');
        } else {
          setError(`비밀번호가 일치하지 않습니다. (${attempts + 1}/3)`);
        }
        setPassword('');
        return;
      }

      setCheckinState({ pinCode: password });
      router.push('/checkin');
    } catch (err) {
      console.error('Verification error:', err);
      setError('확인 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-submit when 4 digits entered
  const handlePasswordComplete = async () => {
    if (password.length === 4 && !isLoading) {
      await handleSubmit();
    }
  };

  const handleTooManyAttempts = () => {
    setError(null);
    router.push('/checkin/select');
  };

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | REG_TERMINAL" />

      {/* 2:1 Layout - Left Display, Right Keypad */}
      <div className="relative z-10 flex items-center gap-16 page-enter">
        {/* Left: Display Area */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-[2]"
        >
          <div className="mb-6 text-center">
            <p className="text-lab-gray text-sm font-main mb-2">
              환영합니다
            </p>
            <h2 className="text-lab-orange text-3xl font-heading uppercase mb-4">
              {currentUser.codename}
            </h2>
          </div>

          <CodeDisplay
            code={password}
            length={4}
            masked
            label="PASSWORD [4-DIGIT]"
          />

          {/* Loading indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 text-lab-orange font-tech text-center"
            >
              확인 중...
            </motion.div>
          )}
        </motion.div>

        {/* Right: Keypad */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1"
        >
          <Keypad
            onKeyPress={(key) => {
              handleKeyPress(key);
              if (password.length === 3) {
                setTimeout(handlePasswordComplete, 100);
              }
            }}
            onDelete={handleDelete}
            onClear={handleClear}
            disabled={isLoading}
          />
        </motion.div>
      </div>

      <BackButton onClick={() => router.push('/checkin/existing/nickname')} />

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={attempts >= 3 ? handleTooManyAttempts : () => setError(null)}
        title="오류"
        actions={[
          {
            label: '확인',
            onClick: attempts >= 3 ? handleTooManyAttempts : () => setError(null),
          },
        ]}
      >
        <p>{error}</p>
      </Modal>
    </main>
  );
}
