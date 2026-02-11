import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { User, NfcCard, GameSession, GameParticipation, AppSettings, Session, GameResult, PlayerResult } from '@/types';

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

// ==================== User API (user_info table) ====================

// 코드 번호로 유저 검색
export async function searchUsersByCode(codeNumber: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('user_info')
    .select('*')
    .eq('code_number', codeNumber);

  if (error) throw error;
  return data || [];
}

// 닉네임으로 유저 검색 (중복 확인용)
export async function searchUsersByNickname(nickname: string): Promise<User[]> {
  const { data, error } = await supabase
    .from('user_info')
    .select('*')
    .ilike('nickname', nickname);

  if (error) throw error;
  return data || [];
}

// 유저 생성
export async function createUser(nickname: string, password: string, phone?: string): Promise<User> {
  const actualPhone = phone || `kiosk-${Date.now()}`;
  // code_number = 전화번호 뒷 4자리, 충돌 시 랜덤 생성
  const codeNumber = await generateCodeNumber(actualPhone);

  const { data, error } = await supabase
    .from('user_info')
    .insert({
      name: nickname,
      phone: actualPhone,
      nickname,
      password,
      code_number: codeNumber,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 전화번호 뒷 4자리 기반 code_number 생성 (충돌 시 랜덤 fallback)
async function generateCodeNumber(phone: string): Promise<string> {
  // 전화번호 뒷 4자리 추출 (하이픈 제거 후)
  const digits = phone.replace(/\D/g, '');
  let code = digits.slice(-4);

  // 4자리 미만이면 랜덤 생성
  if (code.length < 4) {
    code = String(Math.floor(1000 + Math.random() * 9000));
  }

  let attempts = 0;
  while (attempts < 100) {
    const { data, error } = await supabase
      .from('user_info')
      .select('id')
      .eq('code_number', code)
      .single();

    // PGRST116 = no rows found → 코드 사용 가능
    if (error && error.code === 'PGRST116') return code;
    // 다른 DB 에러면 throw
    if (error && error.code !== 'PGRST116') throw error;
    // data가 있으면 충돌 → 랜덤 4자리 생성
    if (data) {
      code = String(Math.floor(1000 + Math.random() * 9000));
      attempts++;
      continue;
    }

    return code;
  }

  throw new Error('code_number 생성 실패: 100회 시도 초과');
}

// 유저 ID로 조회
export async function getUserById(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('user_info')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// 유저 비밀번호 확인
export async function verifyUserPassword(userId: string, password: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('user_info')
    .select('password')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data?.password === password;
}

// 유저 경험치/크레딧 업데이트
export async function updateUserStats(
  userId: string,
  expToAdd: number,
  creditToAdd: number
): Promise<User> {
  const { data: user, error: fetchError } = await supabase
    .from('user_info')
    .select('*')
    .eq('id', userId)
    .single();

  if (fetchError) throw fetchError;

  const newTotalExp = (user.total_exp || 0) + expToAdd;
  const newCredits = (user.credits || 0) + creditToAdd;
  const newTotalCredit = (user.total_credit || 0) + creditToAdd;

  // 레벨 계산
  const { calculateLevel } = await import('@/constants/rewards');
  const newLevel = calculateLevel(newTotalExp);

  const { data, error } = await supabase
    .from('user_info')
    .update({
      total_exp: newTotalExp,
      credits: newCredits,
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

// ==================== Game Results API ====================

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

// 게임 결과 저장/업데이트
export async function saveGameResults(
  gameName: string,
  results: PlayerResult[],
  totalPlayers: number
): Promise<GameResult> {
  const { data, error } = await supabase
    .from('game_results')
    .upsert(
      {
        game_name: gameName,
        results,
        total_players: totalPlayers,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'game_name' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==================== Admin: Session (sessions table) API ====================

// 날짜별 세션 조회
export async function getSessionsByDate(date: string): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('session_date', date)
    .order('session_time');

  if (error) throw error;
  return data || [];
}

// 모든 세션 조회
export async function getAllSessions(): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('session_date', { ascending: false })
    .order('session_time', { ascending: false });

  if (error) throw error;
  return data || [];
}

// 세션 생성
export async function createSession(data: {
  session_date: string;
  session_time: string;
  game_name: string;
}): Promise<Session> {
  // session_id 자동 생성: YYMMDD + A0A + 시퀀스 번호
  const datePart = data.session_date.replace(/-/g, '').slice(2); // YYMMDD
  const prefix = `${datePart}A0A`;
  const existingSessions = await getSessionsByDate(data.session_date);
  // 기존 session_id에서 최대 시퀀스 번호 추출 (삭제된 세션 고려)
  const maxSequence = existingSessions.reduce((max, s) => {
    const match = s.session_id.match(/A0A(\d+)$/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  const sessionId = `${prefix}${maxSequence + 1}`;

  const { data: created, error } = await supabase
    .from('sessions')
    .insert({
      session_id: sessionId,
      game_name: data.game_name,
      session_date: data.session_date,
      session_time: data.session_time,
    })
    .select()
    .single();

  if (error) throw error;
  return created;
}

// 세션 삭제
export async function deleteSession(sessionId: string): Promise<void> {
  const { error } = await supabase
    .from('sessions')
    .delete()
    .eq('session_id', sessionId);

  if (error) throw error;
}

// 활성(모집중) 세션 목록
export async function getAvailableSessions(): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .gte('session_date', new Date().toISOString().split('T')[0])
    .order('session_date')
    .order('session_time');

  if (error) throw error;
  return data || [];
}

// 키오스크에 세션 연결 (game_sessions 생성 + app_settings 업데이트)
export async function linkSessionToKiosk(
  gameName: string,
  mode: 'checkin' | 'checkout'
): Promise<void> {
  // 기존 활성 game_session 종료
  const { error: closeError } = await supabase
    .from('game_sessions')
    .update({ status: 'completed' })
    .eq('status', 'active');

  if (closeError) throw closeError;

  // 새 game_session 생성
  const { error: createError } = await supabase
    .from('game_sessions')
    .insert({ game_name: gameName })
    .select()
    .single();

  if (createError) throw createError;

  // app_settings 업데이트
  await updateAppSettings({
    current_mode: mode,
    current_game_name: gameName,
  });
}

// ==================== Admin: User Credit API ====================

// 유저 목록 조회 (검색, 페이지네이션)
export async function getUserInfoList(
  search?: string,
  offset = 0,
  limit = 10
): Promise<{ users: User[]; total: number }> {
  let query = supabase.from('user_info').select('*', { count: 'exact' });

  if (search) {
    query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%,nickname.ilike.%${search}%`);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return { users: data || [], total: count || 0 };
}

// 유저 크레딧 업데이트
export async function updateUserCredits(userId: string, newCredits: number): Promise<void> {
  const { error } = await supabase
    .from('user_info')
    .update({ credits: newCredits, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) throw error;
}

// ==================== Admin: Reservation API ====================

// 세션별 예약 조회
export async function getReservationsBySession(sessionId: string): Promise<Array<{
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
}>> {
  const { data, error } = await supabase
    .from('apply')
    .select(`
      id,
      user_id,
      session_id,
      used_credits,
      final_price,
      status,
      created_at,
      user_info!inner(name, phone, nickname)
    `)
    .eq('session_id', sessionId)
    .order('created_at');

  if (error) throw error;

  // Flatten the joined data
  return (data || []).map((row: Record<string, unknown>) => {
    const userInfo = (row.user_info as Record<string, unknown>) || {};
    return {
      id: row.id as string,
      user_id: row.user_id as string,
      session_id: row.session_id as string,
      used_credits: row.used_credits as number,
      final_price: row.final_price as number,
      status: row.status as string,
      created_at: row.created_at as string,
      user_name: (userInfo.name as string) || '-',
      user_phone: (userInfo.phone as string) || '-',
      user_nickname: (userInfo.nickname as string | null) || null,
    };
  });
}
