// Web NFC API 타입 정의
interface NDEFReader {
  scan(): Promise<void>;
  onreading: ((event: NDEFReadingEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
}

interface NDEFReadingEvent extends Event {
  serialNumber: string;
  message: NDEFMessage;
}

interface NDEFMessage {
  records: NDEFRecord[];
}

interface NDEFRecord {
  recordType: string;
  mediaType?: string;
  id?: string;
  data?: DataView;
  encoding?: string;
  lang?: string;
}

declare global {
  interface Window {
    NDEFReader?: new () => NDEFReader;
  }
}

// NFC 지원 여부 확인
export function isNfcSupported(): boolean {
  return typeof window !== 'undefined' && 'NDEFReader' in window;
}

// NFC 리더 클래스
class NfcManager {
  private reader: NDEFReader | null = null;
  private isScanning = false;
  private onTagReadCallback: ((uid: string) => void) | null = null;
  private onErrorCallback: ((error: Error) => void) | null = null;

  // NFC 초기화
  async initialize(): Promise<boolean> {
    if (!isNfcSupported()) {
      console.warn('Web NFC is not supported on this device/browser');
      return false;
    }

    try {
      this.reader = new window.NDEFReader!();
      return true;
    } catch (error) {
      console.error('Failed to initialize NFC reader:', error);
      return false;
    }
  }

  // NFC 스캔 시작
  async startScan(
    onTagRead: (uid: string) => void,
    onError?: (error: Error) => void
  ): Promise<void> {
    if (!this.reader) {
      const initialized = await this.initialize();
      if (!initialized) {
        onError?.(new Error('NFC not supported'));
        return;
      }
    }

    if (this.isScanning) {
      return;
    }

    this.onTagReadCallback = onTagRead;
    this.onErrorCallback = onError || null;

    try {
      await this.reader!.scan();
      this.isScanning = true;

      this.reader!.onreading = (event: NDEFReadingEvent) => {
        const uid = event.serialNumber;
        if (uid && this.onTagReadCallback) {
          this.onTagReadCallback(uid);
        }
      };

      this.reader!.onerror = (event: Event) => {
        console.error('NFC read error:', event);
        this.onErrorCallback?.(new Error('NFC read error'));
      };
    } catch (error) {
      console.error('Failed to start NFC scan:', error);
      this.isScanning = false;

      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          this.onErrorCallback?.(new Error('NFC permission denied'));
        } else if (error.name === 'NotSupportedError') {
          this.onErrorCallback?.(new Error('NFC not supported'));
        } else {
          this.onErrorCallback?.(error);
        }
      }
    }
  }

  // NFC 스캔 중지
  stopScan(): void {
    this.isScanning = false;
    this.onTagReadCallback = null;
    this.onErrorCallback = null;
  }

  // 스캔 상태 확인
  isScanningActive(): boolean {
    return this.isScanning;
  }
}

// 싱글톤 인스턴스
export const nfcManager = new NfcManager();

// NFC 권한 요청 (사용자 제스처 필요)
export async function requestNfcPermission(): Promise<boolean> {
  if (!isNfcSupported()) {
    return false;
  }

  try {
    // NFC 권한은 scan() 호출 시 자동으로 요청됨
    const reader = new window.NDEFReader!();
    await reader.scan();
    return true;
  } catch (error) {
    console.error('NFC permission denied:', error);
    return false;
  }
}

// NFC UID 포맷팅 (일관된 형식으로 변환)
export function formatNfcUid(uid: string): string {
  // 콜론 구분자 제거하고 대문자로 변환
  return uid.replace(/:/g, '').toUpperCase();
}
