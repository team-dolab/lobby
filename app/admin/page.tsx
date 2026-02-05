'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import {
  verifyAdminPassword,
  getAppSettings,
  updateAppSettings,
  createGameSession,
  getActiveGameSession,
  endGameSession,
} from '@/lib/supabase';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';
import Button from '@/components/ui/Button';
import Keypad from '@/components/ui/Keypad';
import CodeDisplay from '@/components/ui/CodeDisplay';
import Modal from '@/components/ui/Modal';

type AdminStep = 'password' | 'menu' | 'game_name' | 'mode_switch';

export default function AdminPage() {
  const router = useRouter();
  const { mode, setMode, currentGameSession, setCurrentGameSession } = useAppStore();
  const [step, setStep] = useState<AdminStep>('password');
  const [password, setPassword] = useState('');
  const [gameName, setGameName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load current game session
  useEffect(() => {
    const loadData = async () => {
      try {
        const session = await getActiveGameSession();
        if (session) {
          setCurrentGameSession(session);
          setGameName(session.game_name);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      }
    };
    loadData();
  }, [setCurrentGameSession]);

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

  const handlePasswordSubmit = async () => {
    if (password.length !== 4) return;

    setIsLoading(true);
    setError(null);

    try {
      const isValid = await verifyAdminPassword(password);

      if (!isValid) {
        setError('비밀번호가 일치하지 않습니다.');
        setPassword('');
        return;
      }

      setStep('menu');
    } catch (err) {
      console.error('Password verification error:', err);
      setError('확인 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeSwitch = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const newMode = mode === 'checkin' ? 'checkout' : 'checkin';
      await updateAppSettings({ current_mode: newMode });
      setMode(newMode);
      setSuccessMessage(`모드가 ${newMode === 'checkin' ? '체크인' : '체크아웃'}으로 변경되었습니다.`);
    } catch (err) {
      console.error('Mode switch error:', err);
      setError('모드 변경 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGame = async () => {
    if (!gameName.trim()) {
      setError('게임 이름을 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const session = await createGameSession(gameName.trim());
      setCurrentGameSession(session);
      await updateAppSettings({ current_game_name: gameName.trim() });
      setSuccessMessage(`새 게임 "${gameName.trim()}"이(가) 시작되었습니다.`);
      setStep('menu');
    } catch (err) {
      console.error('Create game error:', err);
      setError('게임 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndGame = async () => {
    if (!currentGameSession) return;

    setIsLoading(true);
    setError(null);

    try {
      await endGameSession(currentGameSession.id);
      setCurrentGameSession(null);
      setGameName('');
      setSuccessMessage('게임이 종료되었습니다.');
    } catch (err) {
      console.error('End game error:', err);
      setError('게임 종료 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen lab-bg-pattern flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="DO:LAB | ADMIN" showStatus={false} />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {/* Password Step */}
        {step === 'password' && (
          <>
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
                onKeyPress={(key) => {
                  handlePasswordKeyPress(key);
                  if (password.length === 3) {
                    setTimeout(handlePasswordSubmit, 100);
                  }
                }}
                onDelete={handlePasswordDelete}
                onClear={handlePasswordClear}
                disabled={isLoading}
              />
            </motion.div>
          </>
        )}

        {/* Menu Step */}
        {step === 'menu' && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
                Admin Menu
              </h2>
              {currentGameSession && (
                <p className="text-lab-gray text-sm font-main">
                  현재 게임: <span className="text-lab-orange">{currentGameSession.game_name}</span>
                </p>
              )}
            </motion.div>

            <div className="w-full space-y-4">
              {/* Current mode display */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="tech-box"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lab-gray font-main text-sm">현재 모드</span>
                  <span
                    className={`font-heading text-lg uppercase ${
                      mode === 'checkin' ? 'text-green-500' : 'text-lab-orange'
                    }`}
                  >
                    {mode === 'checkin' ? 'CHECK-IN' : 'CHECK-OUT'}
                  </span>
                </div>
              </motion.div>

              {/* Mode switch button */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Button
                  variant={mode === 'checkin' ? 'secondary' : 'primary'}
                  size="lg"
                  fullWidth
                  onClick={handleModeSwitch}
                  disabled={isLoading}
                >
                  {mode === 'checkin' ? '체크아웃 모드로 전환' : '체크인 모드로 전환'}
                </Button>
              </motion.div>

              {/* Game management */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setStep('game_name')}
                  disabled={isLoading}
                >
                  새 게임 시작
                </Button>
              </motion.div>

              {currentGameSession && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Button
                    variant="danger"
                    size="md"
                    fullWidth
                    onClick={handleEndGame}
                    disabled={isLoading}
                  >
                    현재 게임 종료
                  </Button>
                </motion.div>
              )}
            </div>
          </>
        )}

        {/* Game Name Step */}
        {step === 'game_name' && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h2 className="text-lab-dark text-2xl font-heading uppercase tracking-wider mb-2">
                New Game
              </h2>
              <p className="text-lab-gray text-sm font-main">
                게임 이름을 입력해주세요
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="w-full mb-8"
            >
              <div className="tech-box">
                <div className="text-lab-gray text-xs font-tech uppercase tracking-wider mb-4">
                  GAME NAME
                </div>
                <input
                  type="text"
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  placeholder="게임 이름"
                  className="w-full px-4 py-3 bg-transparent border-none
                             text-lab-orange text-2xl font-tech text-center
                             focus:outline-none
                             placeholder:text-lab-border"
                  autoFocus
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full space-y-3"
            >
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleCreateGame}
                disabled={isLoading || !gameName.trim()}
              >
                게임 시작
              </Button>
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => setStep('menu')}
                disabled={isLoading}
              >
                취소
              </Button>
            </motion.div>
          </>
        )}
      </div>

      <BackButton
        onClick={() => {
          if (step === 'menu' || step === 'password') {
            router.push('/');
          } else {
            setStep('menu');
          }
        }}
        label={step === 'menu' || step === 'password' ? '메인으로' : '뒤로'}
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
        isOpen={!!successMessage}
        onClose={() => setSuccessMessage(null)}
        title="완료"
        actions={[{ label: '확인', variant: 'success', onClick: () => setSuccessMessage(null) }]}
      >
        <p>{successMessage}</p>
      </Modal>
    </main>
  );
}
