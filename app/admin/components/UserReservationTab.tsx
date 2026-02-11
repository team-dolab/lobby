'use client';

import { useState, useEffect } from 'react';
import type { Session } from '@/types';
import { getAllSessions, getReservationsBySession } from '@/lib/supabase';

export default function UserReservationTab() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [reservations, setReservations] = useState<Array<{
    id: string;
    user_id: string;
    session_id: string;
    used_credits: number;
    final_price: number;
    status: string;
    created_at: string;
    user_name: string;
    user_phone: string;
    user_nickname: string | null;
  }>>([]);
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

    if (selectedSessionId) {
      loadReservations(selectedSessionId);
    } else {
      setReservations([]);
    }
  }, [selectedSessionId, sessions]);

  const loadReservations = async (sessionId: string) => {
    setIsLoading(true);
    try {
      const data = await getReservationsBySession(sessionId);
      setReservations(data);
    } catch {
      setMessage({ type: 'error', text: '예약 목록을 불러오지 못했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case '확정': return 'text-green-600 bg-green-50';
      case '신청중': return 'text-yellow-600 bg-yellow-50';
      case '취소': return 'text-red-600 bg-red-50';
      case '환불': return 'text-gray-600 bg-gray-50';
      default: return 'text-lab-gray';
    }
  };

  return (
    <div className="space-y-6">
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">유저 예약 조회</h3>

        {/* Session selector */}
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

        {/* Session info */}
        {selectedSession && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="px-4 py-3 border border-lab-border bg-white">
              <div className="text-lab-gray text-xs font-tech uppercase mb-1">날짜</div>
              <div className="text-lab-dark font-tech text-sm">{selectedSession.session_date}</div>
            </div>
            <div className="px-4 py-3 border border-lab-border bg-white">
              <div className="text-lab-gray text-xs font-tech uppercase mb-1">시간</div>
              <div className="text-lab-dark font-tech text-sm">{selectedSession.session_time}</div>
            </div>
            <div className="px-4 py-3 border border-lab-border bg-white">
              <div className="text-lab-gray text-xs font-tech uppercase mb-1">인원</div>
              <div className="text-lab-dark font-tech text-sm font-bold">
                {selectedSession.current_capacity} / {selectedSession.max_capacity}
              </div>
            </div>
            <div className="px-4 py-3 border border-lab-border bg-white">
              <div className="text-lab-gray text-xs font-tech uppercase mb-1">상태</div>
              <div className={`font-tech text-sm font-bold ${selectedSession.status === '모집중' ? 'text-green-600' : 'text-red-600'}`}>
                {selectedSession.status}
              </div>
            </div>
          </div>
        )}

        {/* Reservations list */}
        {selectedSession && (
          <div className="border border-lab-border">
            {/* Header */}
            <div className="grid grid-cols-6 gap-2 px-4 py-2 bg-lab-bg border-b border-lab-border text-lab-gray text-xs font-tech uppercase">
              <span>이름</span>
              <span>전화번호</span>
              <span>닉네임</span>
              <span>결제금액</span>
              <span>크레딧 사용</span>
              <span>상태</span>
            </div>

            {/* Rows */}
            {isLoading ? (
              <div className="px-4 py-8 text-center text-lab-gray text-sm">불러오는 중...</div>
            ) : reservations.length === 0 ? (
              <div className="px-4 py-8 text-center text-lab-gray text-sm">예약자가 없습니다.</div>
            ) : (
              reservations.map((r) => (
                <div key={r.id} className="grid grid-cols-6 gap-2 px-4 py-3 border-b border-lab-border last:border-b-0">
                  <span className="text-lab-dark font-main text-sm">{r.user_name}</span>
                  <span className="text-lab-gray font-tech text-sm">{r.user_phone}</span>
                  <span className="text-lab-orange font-tech text-sm">{r.user_nickname || '-'}</span>
                  <span className="text-lab-dark font-tech text-sm">{r.final_price.toLocaleString()}원</span>
                  <span className="text-lab-gray font-tech text-sm">{r.used_credits.toLocaleString()}</span>
                  <span className={`text-xs font-tech px-2 py-0.5 inline-block w-fit ${statusColor(r.status)}`}>
                    {r.status}
                  </span>
                </div>
              ))
            )}

            {/* Total */}
            {reservations.length > 0 && (
              <div className="px-4 py-3 bg-lab-bg border-t border-lab-border text-right">
                <span className="text-lab-dark font-tech text-sm font-bold">
                  합계: {reservations.length} / {selectedSession.max_capacity}명
                </span>
              </div>
            )}
          </div>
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
