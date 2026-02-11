'use client';

import { useState, useEffect, useRef } from 'react';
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
  const isSubmitting = useRef(false);

  // If no codename, redirect back
  useEffect(() => {
    if (!checkinState.nickname) {
      router.push('/checkin/new/name');
    }
  }, [checkinState.nickname, router]);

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

  // 비밀번호 4자리 입력 시 confirm 단계로 이동
  useEffect(() => {
    if (password.length === 4 && step === 'enter') {
      setStep('confirm');
    }
  }, [password, step]);

  // 확인 비밀번호 4자리 입력 시 자동 제출
  useEffect(() => {
    if (confirmPassword.length !== 4 || step !== 'confirm' || isLoading || isSubmitting.current) return;

    const submit = async () => {
      if (password !== confirmPassword) {
        setError('비밀번호가 일치하지 않습니다. 다시 입력해주세요.');
        setPassword('');
        setConfirmPassword('');
        setStep('enter');
        return;
      }

      isSubmitting.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const user = await createUser(checkinState.nickname, password, checkinState.phone ? `010${checkinState.phone}` : undefined);
        setCurrentUser(user);
        setCheckinState({ password, codeNumber: user.code_number || '' });
        setNewCode(user.code_number || '');
        setSuccessModal(true);
      } catch (err) {
        console.error('Registration error:', err);
        setError('등록 중 오류가 발생했습니다. 다시 시도해주세요.');
      } finally {
        setIsLoading(false);
        isSubmitting.current = false;
      }
    };

    submit();
  }, [confirmPassword, step, isLoading, password, checkinState.nickname, checkinState.phone, setCurrentUser, setCheckinState]);

  const handleSuccessClose = () => {
    setSuccessModal(false);
    router.push('/checkin');
  };

  if (!checkinState.nickname) return null;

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
              코드네임
            </p>
            <h2 className="text-lab-orange text-3xl font-heading uppercase mb-4">
              {checkinState.nickname}
            </h2>
            <p className="text-lab-gray text-sm font-main">
              {step === 'enter'
                ? '4자리 비밀번호를 설정해주세요'
                : '비밀번호를 다시 입력해주세요'}
            </p>
          </div>

          <motion.div key={step}>
            <CodeDisplay
              code={step === 'enter' ? password : confirmPassword}
              length={4}
              masked
              label={step === 'enter' ? 'SET PASSWORD [4-DIGIT]' : 'CONFIRM PASSWORD [4-DIGIT]'}
            />
          </motion.div>

          {/* Step indicator */}
          <div className="flex justify-center gap-2 mt-6">
            <div
              className={`w-3 h-3 rounded-full ${
                step === 'enter' ? 'bg-lab-orange' : 'bg-lab-border'
              }`}
            />
            <div
              className={`w-3 h-3 rounded-full ${
                step === 'confirm' ? 'bg-lab-orange' : 'bg-lab-border'
              }`}
            />
          </div>

          {/* Loading indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-lab-orange font-tech text-center"
            >
              등록 중...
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
            onKeyPress={handleKeyPress}
            onDelete={handleDelete}
            onClear={handleClear}
            disabled={isLoading}
          />
        </motion.div>
      </div>

      <BackButton
        onClick={() => {
          if (step === 'confirm') {
            setStep('enter');
            setConfirmPassword('');
          } else {
            router.push('/checkin/new/phone');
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
          <p className="mb-4">환영합니다, {checkinState.nickname}님!</p>
          <p className="text-sm text-lab-gray mb-4">
            다음 방문 시 사용할 코드입니다
          </p>
          <div className="text-5xl font-tech text-lab-orange py-4">
            {newCode}
          </div>
          <p className="text-xs text-lab-gray mt-4">
            이 코드를 기억해주세요!
          </p>
        </div>
      </Modal>
    </main>
  );
}
