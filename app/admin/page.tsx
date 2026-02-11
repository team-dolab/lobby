'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { verifyAdminPassword } from '@/lib/supabase';
import type { AdminTab } from '@/types';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Keypad from '@/components/ui/Keypad';
import CodeDisplay from '@/components/ui/CodeDisplay';
import Modal from '@/components/ui/Modal';
import AdminTabs from './components/AdminTabs';
import GameRegistrationTab from './components/GameRegistrationTab';
import GameResultsTab from './components/GameResultsTab';
import SessionManagementTab from './components/SessionManagementTab';
import UserCreditTab from './components/UserCreditTab';
import UserReservationTab from './components/UserReservationTab';

type AdminStep = 'password' | 'dashboard';

export default function AdminPage() {
  const router = useRouter();
  const [step, setStep] = useState<AdminStep>('password');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('game_registration');

  const handlePasswordKeyPress = (key: string) => {
    if (password.length < 4) {
      setPassword((prev) => prev + key);
    }
  };

  const handlePasswordDelete = () => {
    setPassword((prev) => prev.slice(0, -1));
  };

  const handlePasswordClear = () => {
    setPassword('');
  };

  const isSubmitting = useRef(false);

  // 4자리 입력 완료 시 자동 제출 (useEffect로 stale closure 방지)
  useEffect(() => {
    if (password.length !== 4 || isLoading || isSubmitting.current) return;

    const submit = async () => {
      isSubmitting.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const isValid = await verifyAdminPassword(password);

        if (!isValid) {
          setError('비밀번호가 일치하지 않습니다.');
          setPassword('');
          return;
        }

        setStep('dashboard');
      } catch (err) {
        console.error('Password verification error:', err);
        setError('확인 중 오류가 발생했습니다.');
      } finally {
        setIsLoading(false);
        isSubmitting.current = false;
      }
    };

    submit();
  }, [password, isLoading]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'game_registration':
        return <GameRegistrationTab />;
      case 'game_results':
        return <GameResultsTab />;
      case 'session_management':
        return <SessionManagementTab />;
      case 'user_credit':
        return <UserCreditTab />;
      case 'user_reservation':
        return <UserReservationTab />;
    }
  };

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | ADMIN" showStatus={false} />

      {/* Password Step */}
      {step === 'password' && (
        <div className="relative z-10 flex flex-col items-center justify-center flex-1 page-enter max-w-md w-full px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
              Admin Auth
            </h2>
            <p className="text-lab-gray text-sm font-main">
              관리자 비밀번호를 입력해주세요
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <CodeDisplay code={password} length={4} masked label="ADMIN PASSWORD" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Keypad
              onKeyPress={handlePasswordKeyPress}
              onDelete={handlePasswordDelete}
              onClear={handlePasswordClear}
              disabled={isLoading}
            />
          </motion.div>
        </div>
      )}

      {/* Dashboard Step */}
      {step === 'dashboard' && (
        <div className="relative z-10 flex flex-col flex-1 w-full max-w-5xl px-4 pt-20 pb-16">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AdminTabs activeTab={activeTab} onTabChange={setActiveTab} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex-1 overflow-y-auto"
          >
            {renderTabContent()}
          </motion.div>
        </div>
      )}

      <BackButton
        onClick={() => {
          if (step === 'dashboard') {
            setStep('password');
            setPassword('');
          } else {
            router.push('/');
          }
        }}
        label={step === 'dashboard' ? '로그아웃' : '메인으로'}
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
    </main>
  );
}
