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

    setCheckinState({ nickname: trimmedName });
    router.push('/checkin/new/phone');
  };

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | REG_TERMINAL" />

      {/* 2:1 Layout - Top Display, Bottom Keyboard Area */}
      <div className="relative z-10 flex flex-col items-center page-enter max-w-xl w-full px-4">
        {/* Top: Display Area */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full mb-8"
        >
          <div className="mb-6">
            <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
              Enter Codename
            </h2>
            <p className="text-lab-gray text-sm font-main">
              DO:LAB에서 사용할 닉네임입니다 (최대 6자)
            </p>
          </div>

          <div className="tech-box">
            <div className="text-lab-gray text-xs font-tech uppercase tracking-wider mb-4">
              CODENAME [MAX 6 CHARS]
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 6))}
              placeholder="코드네임"
              maxLength={6}
              className="w-full px-4 py-3 bg-transparent border-none
                         text-lab-orange text-3xl font-tech text-center tracking-wider
                         focus:outline-none
                         placeholder:text-lab-border"
              autoFocus
            />
          </div>
          <div className="flex justify-between mt-2 px-2">
            <span className="text-lab-gray text-xs font-main">
              영문, 한글, 숫자 가능
            </span>
            <span className="text-lab-gray text-xs font-tech">
              {name.length}/6
            </span>
          </div>
        </motion.div>

        {/* Bottom: Virtual Keyboard Visual (disabled) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full mb-8"
        >
          <div className="bg-white border border-lab-border p-4 rounded opacity-50">
            <div className="grid grid-cols-10 gap-1 mb-2">
              {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((key) => (
                <div key={key} className="aspect-square flex items-center justify-center bg-lab-bg border border-lab-border text-sm font-tech text-lab-gray">
                  {key}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-9 gap-1 mb-2 px-4">
              {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map((key) => (
                <div key={key} className="aspect-square flex items-center justify-center bg-lab-bg border border-lab-border text-sm font-tech text-lab-gray">
                  {key}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 px-8">
              {['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((key) => (
                <div key={key} className="aspect-square flex items-center justify-center bg-lab-bg border border-lab-border text-sm font-tech text-lab-gray">
                  {key}
                </div>
              ))}
            </div>
            <p className="text-center text-lab-gray text-xs mt-4">태블릿 키보드 사용</p>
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
