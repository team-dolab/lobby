/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'cyber-black': '#0a0a0f',
        'cyber-dark': '#12121a',
        'cyber-cyan': '#00e5ff',
        'cyber-green': '#00ff87',
        'cyber-yellow': '#ffd700',
        'cyber-red': '#ff3366',
        'cyber-orange': '#ff6600',
        'cyber-purple': '#bf00ff',
        'cyber-gray': '#2a2a3a',
        'cyber-gray-light': '#4a4a5a',
      },
      fontFamily: {
        mono: ['DungGeunMo', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'typing': 'typing 0.5s steps(1) infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor, 0 0 10px currentColor' },
          '100%': { boxShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor' },
        },
        typing: {
          '0%, 100%': { borderColor: 'transparent' },
          '50%': { borderColor: '#00e5ff' },
        },
      },
    },
  },
  plugins: [],
}
