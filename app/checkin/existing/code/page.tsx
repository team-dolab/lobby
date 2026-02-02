'use client';

import { useState } from 'react';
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

  const handleSubmit = async () => {
    if (code.length !== 4) return;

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
    }
  };

  // Auto-submit when 4 digits entered
  const handleCodeComplete = async () => {
    if (code.length === 4 && !isLoading) {
      await handleSubmit();
    }
  };

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="CHECK-IN" subtitle="코드 입력" />

      <div className="relative z-10 flex flex-col items-center page-enter">
        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-cyber-cyan text-2xl font-mono mb-2 glow-cyan">
            4자리 코드를 입력해주세요
          </h2>
          <p className="text-cyber-gray-light text-sm font-mono">
            처음 등록할 때 받은 코드입니다
          </p>
        </motion.div>

        {/* Code display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <CodeDisplay code={code} length={4} />
        </motion.div>

        {/* Keypad */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Keypad
            onKeyPress={(key) => {
              handleKeyPress(key);
              if (code.length === 3) {
                // Will become 4 after this press
                setTimeout(handleCodeComplete, 100);
              }
            }}
            onDelete={handleDelete}
            onClear={handleClear}
            disabled={isLoading}
          />
        </motion.div>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 text-cyber-cyan font-mono"
          >
            검색 중...
          </motion.div>
        )}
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
