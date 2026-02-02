'use client';

import { useAppStore } from '@/store/useAppStore';

interface HudOverlayProps {
  title?: string;
  subtitle?: string;
  showStatus?: boolean;
}

export default function HudOverlay({
  title,
  subtitle,
  showStatus = true,
}: HudOverlayProps) {
  const { isOnline, nfcSupported, mode } = useAppStore();

  return (
    <>
      {/* Corner decorations */}
      <div className="hud-corner hud-corner-tl" />
      <div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" />
      <div className="hud-corner hud-corner-br" />

      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-20 z-30">
        {/* Left: Mode indicator */}
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              mode === 'checkin' ? 'bg-cyber-green' : 'bg-cyber-orange'
            }`}
          />
          <span className="text-xs font-mono text-cyber-gray-light uppercase tracking-wider">
            {mode === 'checkin' ? 'CHECK-IN' : 'CHECK-OUT'}
          </span>
        </div>

        {/* Center: Title */}
        {title && (
          <div className="absolute left-1/2 -translate-x-1/2 text-center">
            <h1 className="text-cyber-cyan text-xl font-mono uppercase tracking-widest glow-cyan">
              {title}
            </h1>
            {subtitle && (
              <p className="text-cyber-gray-light text-xs font-mono mt-1">{subtitle}</p>
            )}
          </div>
        )}

        {/* Right: Status indicators */}
        {showStatus && (
          <div className="flex items-center gap-4">
            {/* NFC Status */}
            <div className="flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 ${nfcSupported ? 'text-cyber-green' : 'text-cyber-red'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
                />
              </svg>
              <span className="text-xs font-mono text-cyber-gray-light">
                {nfcSupported ? 'NFC' : 'NO NFC'}
              </span>
            </div>

            {/* Online Status */}
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-cyber-green' : 'bg-cyber-red'
                }`}
              />
              <span className="text-xs font-mono text-cyber-gray-light">
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom decorative line */}
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyber-cyan to-transparent opacity-30 z-30" />
    </>
  );
}
