// User types
export interface User {
  id: string;
  codename: string;
  pin_code: string;
  code_number: string;
  total_exp: number;
  total_credit: number;
  level: number;
  created_at: string;
}

// NFC Card types
export interface NfcCard {
  id: string;
  uid: string;
  player_number: number;
  created_at: string;
}

// Game Session types
export interface GameSession {
  id: string;
  game_name: string;
  status: 'active' | 'completed' | 'cancelled';
  player_count: number;
  created_at: string;
}

// Game Participation types
export interface GameParticipation {
  id: string;
  game_session_id: string;
  user_id: string;
  player_number: number;
  rank: number | null;
  exp_earned: number;
  credit_earned: number;
  bonus_exp: number;
  survey_satisfaction: number | null;
  survey_recommendation: number | null;
  mvp_vote: number | null;
  checked_in_at: string;
  checked_out_at: string | null;
  status: 'checked_in' | 'checked_out';
}

// App Settings types
export interface AppSettings {
  id: number;
  current_mode: 'checkin' | 'checkout';
  current_game_name: string | null;
  admin_password: string;
  updated_at: string;
}

// Store types
export interface AppState {
  // Mode
  mode: 'checkin' | 'checkout';
  setMode: (mode: 'checkin' | 'checkout') => void;

  // Current game session
  currentGameSession: GameSession | null;
  setCurrentGameSession: (session: GameSession | null) => void;

  // Current user being processed (during check-in/out flow)
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;

  // Current player number from NFC
  currentPlayerNumber: number | null;
  setCurrentPlayerNumber: (num: number | null) => void;

  // Check-in flow state
  checkinState: {
    isNewPlayer: boolean;
    codename: string;
    pinCode: string;
    codeNumber: string;
    phone: string;
    matchedUsers: User[];
  };
  setCheckinState: (state: Partial<AppState['checkinState']>) => void;
  resetCheckinState: () => void;

  // Check-out flow state
  checkoutState: {
    participation: GameParticipation | null;
    user: User | null;
    rank: number | null;
  };
  setCheckoutState: (state: Partial<AppState['checkoutState']>) => void;
  resetCheckoutState: () => void;

  // Online status
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;

  // NFC status
  nfcSupported: boolean;
  setNfcSupported: (supported: boolean) => void;
}

// Reward types
export interface RankReward {
  rank: number;
  exp: number;
  credit: number;
}

// Survey types
export interface SurveyData {
  satisfaction: number; // 1-5
  recommendation: number; // 1-10
  mvpVote: number | null; // player number 1-12
}

// Game Result types (election-poker-admin 연동용)
export interface PlayerResult {
  player_number: number;
  rank: number;
}

export interface GameResult {
  id: string;
  game_name: string;
  game_type: string;
  results: PlayerResult[];
  total_players: number;
  created_at: string;
  updated_at: string;
}
