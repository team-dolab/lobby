'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { createUser } from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Keypad from '@/components/ui/Keypad';
import CodeDisplay from '@/components/ui/CodeDisplay';
import Modal from '@/components/ui/Modal';

export default function NewPasswordPage() {
  const router = useRouter();
  const { checkinState, setCurrentUser, setCheckinState } = useAppStore();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successModal, setSuccessModal] = useState(false);
  const [newCode, setNewCode] = useState('');

  // If no codename, redirect back
  if (!checkinState.codename) {
    router.push('/checkin/new/name');
    return null;
  }

  const handleKeyPress = (key: string) => {
    if (step === 'enter') {
      if (password.length < 4) {
        setPassword((prev) => prev + key);
      }
    } else {
      if (confirmPassword.length < 4) {
        setConfirmPassword((prev) => prev + key);
      }
    }
  };

  const handleDelete = () => {
    if (step === 'enter') {
      setPassword((prev) => prev.slice(0, -1));
    } else {
      setConfirmPassword((prev) => prev.slice(0, -1));
    }
  };

  const handleClear = () => {
    if (step === 'enter') {
      setPassword('');
    } else {
      setConfirmPassword('');
    }
  };

  const handlePasswordComplete = () => {
    if (password.length === 4 && step === 'enter') {
      setStep('confirm');
    }
  };

  const handleConfirmComplete = async () => {
    if (confirmPassword.length !== 4) return;

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다. 다시 입력해주세요.');
      setPassword('');
      setConfirmPassword('');
      setStep('enter');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const user = await createUser(checkinState.codename, password);
      setCurrentUser(user);
      setCheckinState({ pinCode: password, codeNumber: user.code_number });
      setNewCode(user.code_number);
      setSuccessModal(true);
    } catch (err) {
      console.error('Registration error:', err);
      setError('등록 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessModal(false);
    router.push('/checkin');
  };

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="CHECK-IN" subtitle="비밀번호 설정" />

      <div className="relative z-10 flex flex-col items-center page-enter">
        {/* User info */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <p className="text-cyber-gray-light text-sm font-mono mb-2">
            코드네임
          </p>
          <h2 className="text-cyber-cyan text-3xl font-mono mb-4 glow-cyan">
            {checkinState.codename}
          </h2>
          <p className="text-cyber-gray-light text-sm font-mono">
            {step === 'enter'
              ? '4자리 비밀번호를 설정해주세요'
              : '비밀번호를 다시 입력해주세요'}
          </p>
        </motion.div>

        {/* Password display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          key={step}
          className="mb-8"
        >
          <CodeDisplay
            code={step === 'enter' ? password : confirmPassword}
            length={4}
            masked
          />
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
              if (step === 'enter' && password.length === 3) {
                setTimeout(handlePasswordComplete, 100);
              } else if (step === 'confirm' && confirmPassword.length === 3) {
                setTimeout(handleConfirmComplete, 100);
              }
            }}
            onDelete={handleDelete}
            onClear={handleClear}
            disabled={isLoading}
          />
        </motion.div>

        {/* Step indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 flex gap-2"
        >
          <div
            className={`w-3 h-3 rounded-full ${
              step === 'enter' ? 'bg-cyber-cyan' : 'bg-cyber-gray'
            }`}
          />
          <div
            className={`w-3 h-3 rounded-full ${
              step === 'confirm' ? 'bg-cyber-cyan' : 'bg-cyber-gray'
            }`}
          />
        </motion.div>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-cyber-cyan font-mono"
          >
            등록 중...
          </motion.div>
        )}
      </div>

      <BackButton
        onClick={() => {
          if (step === 'confirm') {
            setStep('enter');
            setConfirmPassword('');
          } else {
            router.push('/checkin/new/name');
          }
        }}
      />

      {/* Error Modal */}
      <Modal
        isOpen={!!error}
        onClose={() => setError(null)}
        title="오류"
        actions={[{ label: '확인', onClick: () => setError(null) }]}
      >
        <p>{error}</p>
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={successModal}
        title="등록 완료!"
        hideCloseButton
        actions={[{ label: '확인', variant: 'success', onClick: handleSuccessClose }]}
      >
        <div className="text-center">
          <p className="mb-4">환영합니다, {checkinState.codename}님!</p>
          <p className="text-sm text-cyber-gray-light mb-4">
            다음 방문 시 사용할 코드입니다
          </p>
          <div className="text-4xl font-mono text-cyber-yellow glow-yellow py-4">
            {newCode}
          </div>
          <p className="text-xs text-cyber-gray-light mt-4">
            이 코드를 기억해주세요!
          </p>
        </div>
      </Modal>
    </main>
  );
}
