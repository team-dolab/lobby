'use client';

import { useState, useEffect } from 'react';
import type { Session } from '@/types';
import { getSessionsByDate, createSession, deleteSession, getAllSessions } from '@/lib/supabase';
import Button from '@/components/ui/Button';

export default function GameRegistrationTab() {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('14:00');
  const [gameName, setGameName] = useState('');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSessions = async () => {
    try {
      const data = await getAllSessions();
      setSessions(data);
    } catch {
      setMessage({ type: 'error', text: '세션 목록을 불러오지 못했습니다.' });
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleCreate = async () => {
    if (!gameName.trim()) {
      setMessage({ type: 'error', text: '게임 이름을 입력해주세요.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);
    try {
      const created = await createSession({
        session_date: date,
        session_time: time,
        game_name: gameName.trim(),
      });
      setMessage({ type: 'success', text: `세션 ${created.session_id} 생성 완료` });
      setGameName('');
      await loadSessions();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: '세션 생성 중 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (sessionId: string) => {
    if (!confirm(`세션 ${sessionId}을 삭제하시겠습니까?`)) return;

    try {
      await deleteSession(sessionId);
      setMessage({ type: 'success', text: `세션 ${sessionId} 삭제 완료` });
      await loadSessions();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: '삭제 중 오류가 발생했습니다.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Create form */}
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">새 세션 등록</h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-lab-gray text-xs font-tech uppercase mb-1">날짜</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
            />
          </div>
          <div>
            <label className="block text-lab-gray text-xs font-tech uppercase mb-1">시간</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
            />
          </div>
          <div>
            <label className="block text-lab-gray text-xs font-tech uppercase mb-1">게임 이름</label>
            <input
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="게임 이름"
              className="w-full px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange placeholder:text-lab-border"
            />
          </div>
        </div>
        <Button variant="primary" size="md" onClick={handleCreate} disabled={isLoading || !gameName.trim()}>
          {isLoading ? '생성 중...' : '세션 등록'}
        </Button>
      </div>

      {/* Message */}
      {message && (
        <div className={`px-4 py-2 text-sm font-main ${message.type === 'success' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'} border ${message.type === 'success' ? 'border-green-200' : 'border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* Sessions list */}
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">등록된 세션 목록</h3>
        {sessions.length === 0 ? (
          <p className="text-lab-gray text-sm font-main">등록된 세션이 없습니다.</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <div key={s.session_id} className="flex items-center justify-between px-4 py-3 border border-lab-border bg-white">
                <div className="flex items-center gap-4">
                  <span className="text-lab-orange font-tech text-sm font-bold">{s.session_id}</span>
                  <span className="text-lab-dark font-main text-sm">{s.game_name}</span>
                  <span className="text-lab-gray font-tech text-xs">{s.session_date} {s.session_time}</span>
                  <span className={`text-xs font-tech px-2 py-0.5 ${s.status === '모집중' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                    {s.status}
                  </span>
                  <span className="text-lab-gray font-tech text-xs">{s.current_capacity}/{s.max_capacity}</span>
                </div>
                <button
                  onClick={() => handleDelete(s.session_id)}
                  className="text-red-500 hover:text-red-700 text-xs font-tech uppercase"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
