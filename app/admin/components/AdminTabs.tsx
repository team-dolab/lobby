'use client';

import type { AdminTab } from '@/types';

const tabs: { id: AdminTab; label: string }[] = [
  { id: 'game_registration', label: '게임 등록' },
  { id: 'game_results', label: '게임 정보' },
  { id: 'session_management', label: '로그인/로그아웃' },
  { id: 'user_credit', label: '유저 크레딧' },
  { id: 'user_reservation', label: '유저 예약' },
];

interface AdminTabsProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
}

export default function AdminTabs({ activeTab, onTabChange }: AdminTabsProps) {
  return (
    <div className="flex overflow-x-auto border-b border-lab-border mb-4 gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`whitespace-nowrap px-4 py-2 text-sm font-tech uppercase tracking-wider transition-colors
            ${
              activeTab === tab.id
                ? 'text-lab-orange border-b-2 border-lab-orange bg-white/50'
                : 'text-lab-gray hover:text-lab-dark'
            }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
