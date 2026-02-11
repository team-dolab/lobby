'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/types';
import { getUserInfoList, updateUserCredits } from '@/lib/supabase';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

export default function UserCreditTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Credit modal
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditMode, setCreditMode] = useState<'+' | '-'>('+');

  const PAGE_SIZE = 10;

  const loadUsers = async (searchTerm?: string, pageOffset = 0) => {
    setIsLoading(true);
    try {
      const result = await getUserInfoList(searchTerm || undefined, pageOffset, PAGE_SIZE);
      setUsers(result.users);
      setTotal(result.total);
    } catch {
      setMessage({ type: 'error', text: '유저 목록을 불러오지 못했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(search, page * PAGE_SIZE);
  }, [page]);

  const handleSearch = () => {
    setPage(0);
    loadUsers(search, 0);
  };

  const handleCreditSave = async () => {
    if (!selectedUser || !creditAmount) return;

    const amount = parseInt(creditAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      setMessage({ type: 'error', text: '올바른 금액을 입력해주세요.' });
      return;
    }

    const newCredits = creditMode === '+'
      ? (selectedUser.credits || 0) + amount
      : Math.max(0, (selectedUser.credits || 0) - amount);

    try {
      await updateUserCredits(selectedUser.id, newCredits);
      setMessage({ type: 'success', text: `${selectedUser.name}님의 크레딧이 ${newCredits}으로 변경되었습니다.` });
      setSelectedUser(null);
      setCreditAmount('');
      await loadUsers(search, page * PAGE_SIZE);
    } catch {
      setMessage({ type: 'error', text: '크레딧 변경 중 오류가 발생했습니다.' });
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="tech-box">
        <h3 className="text-lab-dark font-heading text-lg uppercase mb-4">유저 크레딧 관리</h3>

        {/* Search */}
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="이름, 전화번호, 닉네임 검색"
            className="flex-1 px-3 py-2 border border-lab-border bg-white text-lab-dark font-main text-sm focus:outline-none focus:border-lab-orange placeholder:text-lab-border"
          />
          <Button variant="secondary" size="sm" onClick={handleSearch}>
            검색
          </Button>
        </div>

        {/* User list */}
        <div className="border border-lab-border">
          {/* Header */}
          <div className="grid grid-cols-5 gap-2 px-4 py-2 bg-lab-bg border-b border-lab-border text-lab-gray text-xs font-tech uppercase">
            <span>이름</span>
            <span>전화번호</span>
            <span>닉네임</span>
            <span>크레딧</span>
            <span></span>
          </div>

          {/* Rows */}
          {isLoading ? (
            <div className="px-4 py-8 text-center text-lab-gray text-sm">불러오는 중...</div>
          ) : users.length === 0 ? (
            <div className="px-4 py-8 text-center text-lab-gray text-sm">검색 결과가 없습니다.</div>
          ) : (
            users.map((user) => (
              <div key={user.id} className="grid grid-cols-5 gap-2 px-4 py-3 border-b border-lab-border last:border-b-0 hover:bg-lab-bg/50">
                <span className="text-lab-dark font-main text-sm">{user.name}</span>
                <span className="text-lab-gray font-tech text-sm">{user.phone}</span>
                <span className="text-lab-orange font-tech text-sm">{user.nickname || '-'}</span>
                <span className="text-lab-dark font-tech text-sm font-bold">{user.credits ?? 0}</span>
                <button
                  onClick={() => {
                    setSelectedUser(user);
                    setCreditAmount('');
                    setCreditMode('+');
                  }}
                  className="text-lab-orange hover:text-lab-dark text-xs font-tech uppercase"
                >
                  조정
                </button>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <span className="text-lab-gray text-xs font-tech">
              {total}명 중 {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, total)}
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
                이전
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1}>
                다음
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Message */}
      {message && (
        <div className={`px-4 py-2 text-sm font-main ${message.type === 'success' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'} border ${message.type === 'success' ? 'border-green-200' : 'border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* Credit adjustment modal */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="크레딧 조정"
        actions={[
          { label: '취소', variant: 'secondary', onClick: () => setSelectedUser(null) },
          { label: '적용', variant: 'success', onClick: handleCreditSave },
        ]}
      >
        {selectedUser && (
          <div className="space-y-4">
            <div>
              <p className="text-lab-dark font-main text-sm">
                <strong>{selectedUser.name}</strong> ({selectedUser.nickname || '-'})
              </p>
              <p className="text-lab-gray text-xs mt-1">현재 크레딧: {selectedUser.credits ?? 0}</p>
            </div>
            <div className="flex gap-2 items-center">
              <select
                value={creditMode}
                onChange={(e) => setCreditMode(e.target.value as '+' | '-')}
                className="px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm"
              >
                <option value="+">+</option>
                <option value="-">-</option>
              </select>
              <input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="금액"
                min="0"
                className="flex-1 px-3 py-2 border border-lab-border bg-white text-lab-dark font-tech text-sm focus:outline-none focus:border-lab-orange"
                autoFocus
              />
            </div>
            {creditAmount && !isNaN(parseInt(creditAmount, 10)) && parseInt(creditAmount, 10) > 0 && (
              <p className="text-lab-gray text-xs">
                변경 후: {creditMode === '+' ? (selectedUser.credits || 0) + parseInt(creditAmount, 10) : Math.max(0, (selectedUser.credits || 0) - parseInt(creditAmount, 10))}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
