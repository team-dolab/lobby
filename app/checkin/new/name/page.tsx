'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

export default function NewNamePage() {
  const router = useRouter();
  const { setCheckinState } = useAppStore();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmedName = name.trim();

    if (trimmedName.length === 0) {
      setError('코드네임을 입력해주세요.');
      return;
    }

    if (trimmedName.length > 6) {
      setError('코드네임은 최대 6자까지 가능합니다.');
      return;
    }

    setCheckinState({ codename: trimmedName });
    router.push('/checkin/new/password');
  };

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="CHECK-IN" subtitle="신규 등록" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-cyber-cyan text-2xl font-mono mb-2 glow-cyan">
            코드네임을 입력해주세요
          </h2>
          <p className="text-cyber-gray-light text-sm font-mono">
            DO:LAB에서 사용할 닉네임입니다 (최대 6자)
          </p>
        </motion.div>

        {/* Name input */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full mb-8"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 6))}
            placeholder="코드네임"
            maxLength={6}
            className="w-full px-6 py-4 bg-cyber-dark border-2 border-cyber-gray
                       text-cyber-cyan text-2xl font-mono text-center tracking-wider
                       focus:border-cyber-cyan focus:outline-none
                       placeholder:text-cyber-gray-light"
            autoFocus
          />
          <div className="flex justify-between mt-2 px-2">
            <span className="text-cyber-gray-light text-xs font-mono">
              영문, 한글, 숫자 가능
            </span>
            <span className="text-cyber-gray-light text-xs font-mono">
              {name.length}/6
            </span>
          </div>
        </motion.div>

        {/* Submit button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full"
        >
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSubmit}
            disabled={name.trim().length === 0}
          >
            다음
          </Button>
        </motion.div>
      </div>

      <BackButton onClick={() => router.push('/checkin/select')} />

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={() => setError(null)}
        title="알림"
        actions={[
          { label: '확인', onClick: () => setError(null) },
        ]}
      >
        <p>{error}</p>
      </Modal>
    </main>
  );
}
