'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { searchUsersByCode } from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Keypad from '@/components/ui/Keypad';
import CodeDisplay from '@/components/ui/CodeDisplay';
import Modal from '@/components/ui/Modal';

export default function ExistingCodePage() {
  const router = useRouter();
  const { setCheckinState } = useAppStore();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleKeyPress = (key: string) => {
    if (code.length < 4) {
      setCode((prev) => prev + key);
    }
  };

  const handleDelete = () => {
    setCode((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setCode('');
  };

  const isSubmitting = useRef(false);

  // 4자리 입력 완료 시 자동 제출 (useEffect로 stale closure 방지)
  useEffect(() => {
    if (code.length !== 4 || isLoading || isSubmitting.current) return;

    const submit = async () => {
      isSubmitting.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const users = await searchUsersByCode(code);

        if (users.length === 0) {
          setError('일치하는 코드가 없습니다. 다시 확인해주세요.');
          return;
        }

        setCheckinState({ codeNumber: code, matchedUsers: users });
        router.push('/checkin/existing/nickname');
      } catch (err) {
        console.error('Search error:', err);
        setError('검색 중 오류가 발생했습니다. 다시 시도해주세요.');
      } finally {
        setIsLoading(false);
        isSubmitting.current = false;
      }
    };

    submit();
  }, [code, isLoading, setCheckinState, router]);

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | REG_TERMINAL" />

      {/* 2:1 Layout - Left Display, Right Keypad */}
      <div className="relative z-10 flex items-center gap-16 page-enter">
        {/* Left: Display Area (2 parts) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-[2]"
        >
          <div className="mb-6">
            <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
              Enter Your Code
            </h2>
            <p className="text-lab-gray text-sm font-main">
              처음 등록할 때 받은 코드입니다
            </p>
          </div>

          <CodeDisplay
            code={code}
            length={4}
            label="CODE NUMBER [4-DIGIT]"
          />

          {/* Loading indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 text-lab-orange font-tech text-center"
            >
              검색 중...
            </motion.div>
          )}
        </motion.div>

        {/* Right: Keypad (1 part) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1"
        >
          <Keypad
            onKeyPress={handleKeyPress}
            onDelete={handleDelete}
            onClear={handleClear}
            disabled={isLoading}
          />
        </motion.div>
      </div>

      <BackButton onClick={() => router.push('/checkin/select')} />

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={() => setError(null)}
        title="오류"
        actions={[
          {
            label: '확인',
            onClick: () => {
              setError(null);
              setCode('');
            },
          },
        ]}
      >
        <p>{error}</p>
      </Modal>
    </main>
  );
}
