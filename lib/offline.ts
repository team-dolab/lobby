import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { User, GameParticipation } from '@/types';

// IndexedDB 스키마 정의
interface DoneonDB extends DBSchema {
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { 'by-timestamp': number };
  };
  cachedUsers: {
    key: string;
    value: User;
    indexes: { 'by-code': string };
  };
  pendingParticipations: {
    key: string;
    value: PendingParticipation;
  };
}

interface SyncQueueItem {
  id: string;
  type: 'checkin' | 'checkout' | 'user_create';
  data: Record<string, unknown>;
  timestamp: number;
  retryCount: number;
}

interface PendingParticipation {
  id: string;
  gameSessionId: string;
  userId: string;
  playerNumber: number;
  checkedInAt: string;
}

const DB_NAME = 'doneon-offline';
const DB_VERSION = 1;

let db: IDBPDatabase<DoneonDB> | null = null;

// DB 초기화
export async function initOfflineDb(): Promise<IDBPDatabase<DoneonDB>> {
  if (db) return db;

  db = await openDB<DoneonDB>(DB_NAME, DB_VERSION, {
    upgrade(database) {
      // 동기화 큐 스토어
      const syncStore = database.createObjectStore('syncQueue', { keyPath: 'id' });
      syncStore.createIndex('by-timestamp', 'timestamp');

      // 캐시된 유저 스토어
      const userStore = database.createObjectStore('cachedUsers', { keyPath: 'id' });
      userStore.createIndex('by-code', 'code_number');

      // 대기 중인 참가 기록 스토어
      database.createObjectStore('pendingParticipations', { keyPath: 'id' });
    },
  });

  return db;
}

// 동기화 큐에 항목 추가
export async function addToSyncQueue(
  type: SyncQueueItem['type'],
  data: Record<string, unknown>
): Promise<void> {
  const database = await initOfflineDb();

  const item: SyncQueueItem = {
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    data,
    timestamp: Date.now(),
    retryCount: 0,
  };

  await database.put('syncQueue', item);
}

// 동기화 큐 항목 가져오기
export async function getSyncQueueItems(): Promise<SyncQueueItem[]> {
  const database = await initOfflineDb();
  return database.getAllFromIndex('syncQueue', 'by-timestamp');
}

// 동기화 큐 항목 삭제
export async function removeSyncQueueItem(id: string): Promise<void> {
  const database = await initOfflineDb();
  await database.delete('syncQueue', id);
}

// 동기화 큐 항목 재시도 횟수 증가
export async function incrementRetryCount(id: string): Promise<void> {
  const database = await initOfflineDb();
  const item = await database.get('syncQueue', id);

  if (item) {
    item.retryCount++;
    await database.put('syncQueue', item);
  }
}

// 유저 캐시 저장
export async function cacheUser(user: User): Promise<void> {
  const database = await initOfflineDb();
  await database.put('cachedUsers', user);
}

// 코드로 캐시된 유저 검색
export async function getCachedUserByCode(codeNumber: string): Promise<User | undefined> {
  const database = await initOfflineDb();
  return database.getFromIndex('cachedUsers', 'by-code', codeNumber);
}

// 모든 캐시된 유저 가져오기
export async function getAllCachedUsers(): Promise<User[]> {
  const database = await initOfflineDb();
  return database.getAll('cachedUsers');
}

// 대기 중인 참가 기록 저장
export async function savePendingParticipation(
  participation: PendingParticipation
): Promise<void> {
  const database = await initOfflineDb();
  await database.put('pendingParticipations', participation);
}

// 대기 중인 참가 기록 가져오기
export async function getPendingParticipation(id: string): Promise<PendingParticipation | undefined> {
  const database = await initOfflineDb();
  return database.get('pendingParticipations', id);
}

// 대기 중인 참가 기록 삭제
export async function removePendingParticipation(id: string): Promise<void> {
  const database = await initOfflineDb();
  await database.delete('pendingParticipations', id);
}

// 네트워크 상태 확인
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

// 네트워크 상태 변경 리스너
export function addNetworkListener(
  onOnline: () => void,
  onOffline: () => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

// 동기화 실행
export async function syncWithServer(): Promise<{ success: number; failed: number }> {
  const items = await getSyncQueueItems();
  let success = 0;
  let failed = 0;

  for (const item of items) {
    try {
      // 동적 import로 순환 참조 방지
      const supabase = await import('./supabase');

      switch (item.type) {
        case 'checkin':
          await supabase.checkIn(
            item.data.gameSessionId as string,
            item.data.userId as string,
            item.data.playerNumber as number
          );
          break;
        case 'checkout':
          await supabase.checkOut(
            item.data.participationId as string,
            item.data.rank as number,
            item.data.surveyData as {
              satisfaction?: number;
              recommendation?: number;
              mvpVote?: number;
            }
          );
          break;
        case 'user_create':
          await supabase.createUser(
            item.data.nickname as string,
            item.data.password as string,
            item.data.phone as string | undefined
          );
          break;
      }

      await removeSyncQueueItem(item.id);
      success++;
    } catch (error) {
      console.error(`Failed to sync item ${item.id}:`, error);

      if (item.retryCount >= 3) {
        // 3번 실패하면 큐에서 제거
        await removeSyncQueueItem(item.id);
      } else {
        await incrementRetryCount(item.id);
      }
      failed++;
    }
  }

  return { success, failed };
}
