import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppState, User, GameSession, GameParticipation } from '@/types';

const initialCheckinState = {
  isNewPlayer: false,
  nickname: '',
  password: '',
  codeNumber: '',
  phone: '',
  matchedUsers: [] as User[],
};

const initialCheckoutState = {
  participation: null as GameParticipation | null,
  user: null as User | null,
  rank: null as number | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Mode
      mode: 'checkin',
      setMode: (mode) => set({ mode }),

      // Current game session
      currentGameSession: null,
      setCurrentGameSession: (session) => set({ currentGameSession: session }),

      // Current user being processed
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),

      // Current player number from NFC
      currentPlayerNumber: null,
      setCurrentPlayerNumber: (num) => set({ currentPlayerNumber: num }),

      // Check-in flow state
      checkinState: initialCheckinState,
      setCheckinState: (state) =>
        set((prev) => ({
          checkinState: { ...prev.checkinState, ...state },
        })),
      resetCheckinState: () => set({ checkinState: initialCheckinState }),

      // Check-out flow state
      checkoutState: initialCheckoutState,
      setCheckoutState: (state) =>
        set((prev) => ({
          checkoutState: { ...prev.checkoutState, ...state },
        })),
      resetCheckoutState: () => set({ checkoutState: initialCheckoutState }),

      // Online status
      isOnline: true,
      setIsOnline: (online) => set({ isOnline: online }),

      // NFC status
      nfcSupported: false,
      setNfcSupported: (supported) => set({ nfcSupported: supported }),
    }),
    {
      name: 'doneon-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        mode: state.mode,
        currentGameSession: state.currentGameSession,
      }),
    }
  )
);
