'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HudOverlay from '@/components/layout/HudOverlay';
import Scanlines from '@/components/layout/Scanlines';
import BackButton from '@/components/layout/BackButton';

export default function ExistingNicknamePage() {
  const router = useRouter();
  const { checkinState, setCurrentUser, setCheckinState } = useAppStore();
  const { matchedUsers, codeNumber } = checkinState;

  // Redirect if no users
  useEffect(() => {
    if (matchedUsers.length === 0) {
      router.push('/checkin/existing/code');
    }
  }, [matchedUsers.length, router]);

  const handleSelectUser = (user: typeof matchedUsers[0]) => {
    setCurrentUser(user);
    setCheckinState({ codename: user.codename });
    router.push('/checkin/existing/password');
  };

  // Show nothing while checking/redirecting
  if (matchedUsers.length === 0) {
    return null;
  }

  return (
    <main className="relative min-h-screen bg-cyber-black flex flex-col items-center justify-center overflow-hidden">
      <Scanlines />
      <HudOverlay title="CHECK-IN" subtitle="닉네임 선택" />

      <div className="relative z-10 flex flex-col items-center page-enter max-w-md w-full px-4">
        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-cyber-cyan text-2xl font-mono mb-2 glow-cyan">
            본인의 닉네임을 선택해주세요
          </h2>
          <p className="text-cyber-gray-light text-sm font-mono">
            코드: <span className="text-cyber-cyan">{codeNumber}</span>
          </p>
        </motion.div>

        {/* User list */}
        <div className="w-full space-y-4">
          {matchedUsers.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <button
                onClick={() => handleSelectUser(user)}
                className="w-full p-4 border-2 border-cyber-gray bg-cyber-dark
                           hover:border-cyber-cyan hover:bg-cyber-cyan/10
                           transition-all duration-200 text-left"
                style={{
                  clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-cyber-cyan text-xl font-mono">
                      {user.codename}
                    </span>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-cyber-gray-light text-xs font-mono">
                        LV.{user.level}
                      </span>
                      <span className="text-cyber-gray-light text-xs font-mono">
                        EXP: {user.total_exp}
                      </span>
                    </div>
                  </div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-cyber-gray-light"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* Not me option */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={() => router.push('/checkin/existing/code')}
          className="mt-8 text-cyber-gray-light font-mono text-sm underline
                     hover:text-cyber-cyan transition-colors"
        >
          여기에 없어요
        </motion.button>
      </div>

      <BackButton onClick={() => router.push('/checkin/existing/code')} />
    </main>
  );
}
