'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Session } from '@/types';
import {
  getAvailableSessions,
  getAppSettings,
  getActiveGameSession,
  linkSessionToKiosk,
  updateAppSettings,
  endGameSession,
} from '@/lib/supabase';
import Button from '@/components/ui/Button';

export default function SessionManagementTab() {
  const { mode, setMode, currentGameSession, setCurrentGameSession } = useAppStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [currentGameName, setCurrentGameName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    try {
      const [sessionsData, settings, activeSession] = await Promise.all([
        getAvailableSessions(),
        getAppSettings(),
        getActiveGameSession(),
      ]);
      setSessions(sessionsData);
      if (settings) {
        setCurrentGameName(settings.current_game_name);
      }
      if (activeSession) {
        setCurrentGameSession(activeSession);
      }
    } catch {
      setMessage({ type: 'error', text: '데이터를 불러오지 못했습니다.' });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleModeSwitch = async (newMode: 'checkin' | 'checkout') => {
    setIsLoading(true);
    setMessage(null);
    try {
      await updateAppSettings({ current_mode: newMode });
      setMode(newMode);
      setMessage({ type: 'success', text: `${newMode === 'checkin' ? '체크인' : '체크아웃'} 모드로 전환되었습니다.` });
    } catch {
      setMessage({ type: 'error', text: '모드 전환 중 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkSession = async (linkMode: 'checkin' | 'checkout') => {
    const session = sessions.find((s) => s.session_id === selectedSessionId);
    if (!session) {
      setMessage({ type: 'error', text: '세션을 선택해주세요.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);
    try {
      await linkSessionToKiosk(session.game_name, linkMode);
      setMode(linkMode);
      setCurrentGameName(session.game_name);
      const activeSession = await getActiveGameSession();
      if (activeSession) setCurrentGameSession(activeSession);
      setMessage({ type: 'success', text: `세션 "${session.game_name}"이(가) ${linkMode === 'checkin' ? '체크인' : '체크아웃'} 모드로 연결되었습니다.` });
    } catch {
      setMessage({ type: 'error', text: '세션 연결 중 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndGame = async () => {
    if (!currentGameSession) return;
    if (!confirm('현재 게임을 종료하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return;
    setIsLoading(true);
    try {
      await endGameSession(currentGameSession.id);
      setCurrentGameSession(null);
      setCurrentGameName(null);
      setMessage({ type: 'success', text: '게임이 종료되었습니다.' });
    } catch {
      setMessage({ type: 'error', text: '게임 종료 중 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Current status */}
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">현재 상태</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="px-4 py-3 border border-lab-border bg-white">
            <div className="text-lab-gray text-xs font-tech uppercase mb-1">현재 모드</div>
            <div className={`font-heading text-lg uppercase ${mode === 'checkin' ? 'text-green-500' : 'text-lab-orange'}`}>
              {mode === 'checkin' ? 'CHECK-IN' : 'CHECK-OUT'}
            </div>
          </div>
          <div className="px-4 py-3 border border-lab-border bg-white">
            <div className="text-lab-gray text-xs font-tech uppercase mb-1">연결된 게임</div>
            <div className="text-lab-dark font-tech text-sm">
              {currentGameName || '-'}
            </div>
          </div>
          <div className="px-4 py-3 border border-lab-border bg-white">
            <div className="text-lab-gray text-xs font-tech uppercase mb-1">게임 세션</div>
            <div className="text-lab-dark font-tech text-sm">
              {currentGameSession ? `${currentGameSession.status} (${currentGameSession.player_count}명)` : '-'}
            </div>
          </div>
        </div>
      </div>

      {/* Mode switch */}
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">모드 전환</h3>
        <div className="flex gap-4">
          <Button
            variant={mode === 'checkin' ? 'primary' : 'secondary'}
            size="md"
            onClick={() => handleModeSwitch('checkin')}
            disabled={isLoading || mode === 'checkin'}
          >
            CHECK-IN 모드
          </Button>
          <Button
            variant={mode === 'checkout' ? 'primary' : 'secondary'}
            size="md"
            onClick={() => handleModeSwitch('checkout')}
            disabled={isLoading || mode === 'checkout'}
          >
            CHECK-OUT 모드
          </Button>
          {currentGameSession && (
            <Button variant="danger" size="md" onClick={handleEndGame} disabled={isLoading}>
              현재 게임 종료
            </Button>
          )}
        </div>
      </div>

      {/* Session link */}
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">세션 연결</h3>
        <div className="mb-4">
          <label className="block text-lab-gray text-xs font-tech uppercase mb-1">세션 선택</label>
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
          >
            <option value="">세션을 선택하세요</option>
            {sessions.map((s) => (
              <option key={s.session_id} value={s.session_id}>
                {s.session_id} - {s.game_name} ({s.session_date} {s.session_time})
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-4">
          <Button
            variant="primary"
            size="md"
            onClick={() => handleLinkSession('checkin')}
            disabled={isLoading || !selectedSessionId}
          >
            CHECK-IN으로 연결
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleLinkSession('checkout')}
            disabled={isLoading || !selectedSessionId}
          >
            CHECK-OUT으로 연결
          </Button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`px-4 py-2 text-sm font-main ${message.type === 'success' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'} border ${message.type === 'success' ? 'border-green-200' : 'border-red-200'}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
