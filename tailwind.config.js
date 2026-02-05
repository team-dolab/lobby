/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'lab-orange': '#FF4F00',
        'lab-bg': '#F2F4F6',
        'lab-dark': '#1a1a1a',
        'lab-text': '#222222',
        'lab-gray': '#666666',
        'lab-border': '#dddddd',
        'lab-white': '#ffffff',
      },
      fontFamily: {
        main: ['Noto Sans KR', 'sans-serif'],
        tech: ['Share Tech Mono', 'monospace'],
        heading: ['Montserrat', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
        'breathing': 'breathing 3s ease-in-out infinite',
        'expand-line': 'expandLine 1s ease-out forwards',
        'expand-height': 'expandHeight 2s ease-out forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        breathing: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.9' },
        },
        expandLine: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
        expandHeight: {
          '0%': { maxHeight: '0', opacity: '0' },
          '100%': { maxHeight: '500px', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
