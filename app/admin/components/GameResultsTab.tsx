'use client';

import { useState, useEffect } from 'react';
import type { Session } from '@/types';
import { getAllSessions, saveGameResults, getActiveGameSession, endGameSession } from '@/lib/supabase';
import Button from '@/components/ui/Button';

export default function GameResultsTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [totalPlayers, setTotalPlayers] = useState(8);
  const [ranks, setRanks] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAllSessions();
        setSessions(data);
      } catch {
        setMessage({ type: 'error', text: '세션 목록을 불러오지 못했습니다.' });
      }
    };
    load();
  }, []);

  useEffect(() => {
    const session = sessions.find((s) => s.session_id === selectedSessionId);
    setSelectedSession(session || null);
    setRanks({});
  }, [selectedSessionId, sessions]);

  const handleRankChange = (playerNum: number, rank: number) => {
    setRanks((prev) => ({ ...prev, [playerNum]: rank }));
  };

  const handleSave = async () => {
    if (!selectedSession) return;

    // Validate all players have ranks (현재 인원 범위만 체크)
    const results = [];
    for (let i = 1; i <= totalPlayers; i++) {
      if (ranks[i] === undefined || ranks[i] === 0) {
        setMessage({ type: 'error', text: `PLAYER ${i}의 순위를 선택해주세요.` });
        return;
      }
      results.push({ player_number: i, rank: ranks[i] });
    }

    // Check for duplicate ranks (현재 인원 범위의 값만 비교)
    const rankValues = results.map((r) => r.rank);
    const uniqueRanks = new Set(rankValues);
    if (uniqueRanks.size !== rankValues.length) {
      setMessage({ type: 'error', text: '중복된 순위가 있습니다.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      await saveGameResults(selectedSession.game_name, results, totalPlayers);

      // Auto-complete matching game_session
      const activeSession = await getActiveGameSession();
      if (activeSession && activeSession.game_name === selectedSession.game_name) {
        await endGameSession(activeSession.id);
      }

      setMessage({ type: 'success', text: '게임 결과가 저장되었습니다.' });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: '저장 중 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">게임 정보 입력</h3>

        {/* Session selector */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-lab-gray text-xs font-tech uppercase mb-1">세션 선택</label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
            >
              <option value="">세션을 선택하세요</option>
              {sessions.map((s) => (
                <option key={s.session_id} value={s.session_id}>
                  {s.session_id} - {s.game_name} ({s.session_date})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-lab-gray text-xs font-tech uppercase mb-1">참가 인원</label>
            <select
              value={totalPlayers}
              onChange={(e) => {
                setTotalPlayers(Number(e.target.value));
                setRanks({});
              }}
              className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}명</option>
              ))}
            </select>
          </div>
        </div>

        {/* Rank inputs */}
        {selectedSession && (
          <div className="space-y-3 mb-6">
            <div className="text-lab-gray text-xs font-tech uppercase mb-2">순위 입력</div>
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: totalPlayers }, (_, i) => i + 1).map((playerNum) => (
                <div key={playerNum} className="flex items-center gap-3 px-3 py-2 border border-lab-border bg-white">
                  <span className="text-lab-orange font-tech text-sm font-bold w-24">PLAYER {playerNum}</span>
                  <select
                    value={ranks[playerNum] || ''}
                    onChange={(e) => handleRankChange(playerNum, Number(e.target.value))}
                    className="flex-1 px-2 py-1 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
                  >
                    <option value="">순위</option>
                    {Array.from({ length: totalPlayers }, (_, i) => i + 1).map((r) => (
                      <option key={r} value={r}>{r}등</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedSession && (
          <Button variant="primary" size="md" onClick={handleSave} disabled={isLoading}>
            {isLoading ? '저장 중...' : '결과 저장'}
          </Button>
        )}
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
