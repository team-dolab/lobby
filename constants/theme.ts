// 색상 상수
export const COLORS = {
  black: '#0a0a0f',
  dark: '#12121a',
  cyan: '#00e5ff',
  green: '#00ff87',
  yellow: '#ffd700',
  red: '#ff3366',
  orange: '#ff6600',
  purple: '#bf00ff',
  gray: '#2a2a3a',
  grayLight: '#4a4a5a',
  white: '#ffffff',
} as const;

// 폰트 크기
export const FONT_SIZES = {
  xs: '0.75rem',    // 12px
  sm: '0.875rem',   // 14px
  base: '1rem',     // 16px
  lg: '1.125rem',   // 18px
  xl: '1.25rem',    // 20px
  '2xl': '1.5rem',  // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem', // 36px
  '5xl': '3rem',    // 48px
} as const;

// 간격
export const SPACING = {
  xs: '0.25rem',    // 4px
  sm: '0.5rem',     // 8px
  md: '1rem',       // 16px
  lg: '1.5rem',     // 24px
  xl: '2rem',       // 32px
  '2xl': '3rem',    // 48px
} as const;

// 브레이크포인트 (태블릿 최적화)
export const BREAKPOINTS = {
  tablet: '768px',
  desktop: '1024px',
} as const;

// 애니메이션 지속 시간
export const ANIMATION_DURATION = {
  fast: '150ms',
  normal: '300ms',
  slow: '500ms',
} as const;

// 플레이어 번호별 색상 (1-12)
export const PLAYER_COLORS: Record<number, string> = {
  1: '#ff0000',   // 빨강
  2: '#0066ff',   // 파랑
  3: '#00cc00',   // 초록
  4: '#ffcc00',   // 노랑
  5: '#ff6600',   // 주황
  6: '#9933ff',   // 보라
  7: '#00cccc',   // 청록
  8: '#ff66cc',   // 분홍
  9: '#996633',   // 갈색
  10: '#ffffff',  // 흰색
  11: '#666666',  // 회색
  12: '#000000',  // 검정
};
