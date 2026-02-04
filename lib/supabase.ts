import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { User, NfcCard, GameSession, GameParticipation, AppSettings } from '@/types';

// Supabase 클라이언트 (lazy initialization)
let supabaseInstance: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a mock client for build time
    // Real client will be created at runtime
    console.warn('Supabase credentials not found. Using placeholder.');
    supabaseInstance = createClient(
      'https://placeholder.supabase.co',
      'placeholder-key'
    );
    return supabaseInstance;
  }

  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  return supabaseInstance;
}

export const supabase = {
  get client() {
    return getSupabase();
  },
  from(table: string) {
    return getSupabase().from(table);
  },
  rpc(fn: string, params?: object) {
    return getSupabase().rpc(fn, params);
  },
};

// ==================== User API ====================

// 코드 번호로 유저 검색
export async function searchUsersByCode(codeNumber: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('code_number', codeNumber);

  if (error) throw error;
  return data || [];
}

// 코드네임으로 유저 검색 (중복 확인용)
export async function searchUsersByCodename(codename: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .ilike('codename', codename);

  if (error) throw error;
  return data || [];
}

// 유저 생성
export async function createUser(codename: string, pinCode: string): Promise<User> {
  // 4자리 고유 코드 생성
  const codeNumber = await generateUniqueCode();

  const { data, error } = await supabase
    .from('users')
    .insert({
      codename,
      pin_code: pinCode,
      code_number: codeNumber,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 고유 4자리 코드 생성
async function generateUniqueCode(): Promise<string> {
  let code: string;
  let isUnique = false;

  do {
    code = String(Math.floor(1000 + Math.random() * 9000));
    const { data } = await supabase
      .from('users')
      .select('id')
      .eq('code_number', code)
      .single();

    isUnique = !data;
  } while (!isUnique);

  return code;
}

// 유저 ID로 조회
export async function getUserById(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 유저 비밀번호 확인
export async function verifyUserPin(userId: string, pinCode: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('users')
    .select('pin_code')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data?.pin_code === pinCode;
}

// 유저 경험치/크레딧 업데이트
export async function updateUserStats(
  userId: string,
  expToAdd: number,
  creditToAdd: number
): Promise<User> {
  const { data: user, error: fetchError } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (fetchError) throw fetchError;

  const newTotalExp = user.total_exp + expToAdd;
  const newTotalCredit = user.total_credit + creditToAdd;

  // 레벨 계산
  const { calculateLevel } = await import('@/constants/rewards');
  const newLevel = calculateLevel(newTotalExp);

  const { data, error } = await supabase
    .from('users')
    .update({
      total_exp: newTotalExp,
      total_credit: newTotalCredit,
      level: newLevel,
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==================== NFC Card API ====================

// NFC UID로 카드 조회
export async function getNfcCardByUid(uid: string): Promise<NfcCard | null> {
  const { data, error } = await supabase
    .from('nfc_cards')
    .select('*')
    .eq('uid', uid)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// NFC 카드 등록
export async function registerNfcCard(uid: string, playerNumber: number): Promise<NfcCard> {
  const { data, error } = await supabase
    .from('nfc_cards')
    .insert({ uid, player_number: playerNumber })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==================== Game Session API ====================

// 현재 활성 게임 세션 조회
export async function getActiveGameSession(): Promise<GameSession | null> {
  const { data, error } = await supabase
    .from('game_sessions')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 게임 세션 생성
export async function createGameSession(gameName: string): Promise<GameSession> {
  // 기존 활성 세션 종료
  await supabase
    .from('game_sessions')
    .update({ status: 'completed' })
    .eq('status', 'active');

  const { data, error } = await supabase
    .from('game_sessions')
    .insert({ game_name: gameName })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 게임 세션 종료
export async function endGameSession(sessionId: string): Promise<void> {
  const { error } = await supabase
    .from('game_sessions')
    .update({ status: 'completed' })
    .eq('id', sessionId);

  if (error) throw error;
}

// ==================== Game Participation API ====================

// 체크인 (게임 참가)
export async function checkIn(
  gameSessionId: string,
  userId: string,
  playerNumber: number
): Promise<GameParticipation> {
  const { data, error } = await supabase
    .from('game_participations')
    .insert({
      game_session_id: gameSessionId,
      user_id: userId,
      player_number: playerNumber,
    })
    .select()
    .single();

  if (error) throw error;

  // 게임 세션 플레이어 수 증가
  await supabase.rpc('increment_player_count', { session_id: gameSessionId });

  return data;
}

// 플레이어 번호로 현재 게임 참가 기록 조회
export async function getParticipationByPlayerNumber(
  gameSessionId: string,
  playerNumber: number
): Promise<GameParticipation | null> {
  const { data, error } = await supabase
    .from('game_participations')
    .select('*')
    .eq('game_session_id', gameSessionId)
    .eq('player_number', playerNumber)
    .eq('status', 'checked_in')
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 체크아웃 (게임 종료)
export async function checkOut(
  participationId: string,
  rank: number,
  surveyData?: {
    satisfaction?: number;
    recommendation?: number;
    mvpVote?: number;
  }
): Promise<GameParticipation> {
  const { getRewardByRank, SURVEY_BONUS_EXP } = await import('@/constants/rewards');
  const reward = getRewardByRank(rank);

  const bonusExp = surveyData?.satisfaction ? SURVEY_BONUS_EXP : 0;

  const { data, error } = await supabase
    .from('game_participations')
    .update({
      rank,
      exp_earned: reward.exp,
      credit_earned: reward.credit,
      bonus_exp: bonusExp,
      survey_satisfaction: surveyData?.satisfaction,
      survey_recommendation: surveyData?.recommendation,
      mvp_vote: surveyData?.mvpVote,
      checked_out_at: new Date().toISOString(),
      status: 'checked_out',
    })
    .eq('id', participationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 특정 게임의 모든 참가 기록 조회
export async function getGameParticipations(gameSessionId: string): Promise<GameParticipation[]> {
  const { data, error } = await supabase
    .from('game_participations')
    .select('*')
    .eq('game_session_id', gameSessionId)
    .order('player_number');

  if (error) throw error;
  return data || [];
}

// ==================== App Settings API ====================

// 앱 설정 조회
export async function getAppSettings(): Promise<AppSettings | null> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 앱 설정 업데이트
export async function updateAppSettings(
  settings: Partial<Omit<AppSettings, 'id' | 'updated_at'>>
): Promise<AppSettings> {
  const { data, error } = await supabase
    .from('app_settings')
    .upsert({
      id: 1,
      ...settings,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 관리자 비밀번호 확인
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const settings = await getAppSettings();
  return settings?.admin_password === password;
}

// ==================== Game Results API (election-poker-admin 연동) ====================

import type { GameResult, PlayerResult } from '@/types';

// 게임 이름으로 결과 조회
export async function getGameResultByName(gameName: string): Promise<GameResult | null> {
  const { data, error } = await supabase
    .from('game_results')
    .select('*')
    .eq('game_name', gameName)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 게임 결과에서 특정 플레이어의 순위 조회
export async function getPlayerRankFromGameResult(
  gameName: string,
  playerNumber: number
): Promise<number | null> {
  const result = await getGameResultByName(gameName);

  if (!result) return null;

  const playerResult = result.results.find(
    (r: PlayerResult) => r.player_number === playerNumber
  );

  return playerResult?.rank ?? null;
}
