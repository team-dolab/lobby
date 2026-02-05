'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Keypad from '@/components/ui/Keypad';
import Modal from '@/components/ui/Modal';

export default function NewPhonePage() {
  const router = useRouter();
  const { checkinState, setCheckinState } = useAppStore();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  // If no codename, redirect back
  if (!checkinState.codename) {
    router.push('/checkin/new/name');
    return null;
  }

  const handleKeyPress = (key: string) => {
    if (phone.length < 8) {
      setPhone((prev) => prev + key);
    }
  };

  const handleDelete = () => {
    setPhone((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPhone('');
  };

  const handleSubmit = () => {
    if (phone.length !== 8) {
      setError('전화번호 8자리를 입력해주세요.');
      return;
    }

    setCheckinState({ phone: phone });
    router.push('/checkin/new/password');
  };

  // Format phone for display: 010 - XXXX - XXXX
  const formatPhone = (input: string) => {
    const first = input.slice(0, 4) || '____';
    const second = input.slice(4, 8) || '____';
    return `010 - ${first.padEnd(4, '_')} - ${second.padEnd(4, '_')}`;
  };

  // Auto-submit when 8 digits entered
  const handlePhoneComplete = () => {
    if (phone.length === 8) {
      handleSubmit();
    }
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
          <div className="mb-6">
            <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
              Enter Phone Number
            </h2>
            <p className="text-lab-gray text-sm font-main">
              연락처를 입력해주세요
            </p>
          </div>

          <div className="tech-box">
            <div className="text-lab-gray text-xs font-tech uppercase tracking-wider mb-4">
              PHONE NUMBER [CONTACT]
            </div>
            <div className="text-4xl font-tech text-center tracking-wider">
              {formatPhone(phone).split('').map((char, i) => (
                <span
                  key={i}
                  className={char !== '_' && char !== ' ' && char !== '-' ? 'text-lab-orange' : 'text-lab-border'}
                >
                  {char}
                </span>
              ))}
            </div>
          </div>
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
              if (phone.length === 7) {
                setTimeout(handlePhoneComplete, 100);
              }
            }}
            onDelete={handleDelete}
            onClear={handleClear}
          />
        </motion.div>
      </div>

      <BackButton onClick={() => router.push('/checkin/new/name')} />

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
