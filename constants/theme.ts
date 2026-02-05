// 색상 상수
export const COLORS = {
  orange: '#FF4F00',
  bg: '#F2F4F6',
  dark: '#1a1a1a',
  text: '#222222',
  gray: '#666666',
  border: '#dddddd',
  white: '#ffffff',
  success: '#22c55e',
  error: '#ef4444',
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
