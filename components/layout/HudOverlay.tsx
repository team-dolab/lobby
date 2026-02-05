'use client';

import { useAppStore } from '@/store/useAppStore';

interface HudOverlayProps {
  title?: string;
  showStatus?: boolean;
}

export default function HudOverlay({
  title,
  showStatus = true,
}: HudOverlayProps) {
  const { isOnline, mode } = useAppStore();

  // Format title based on mode
  const displayTitle = title || (mode === 'checkin' ? 'DO:LAB | REG_TERMINAL' : 'DO:LAB | LOGOUT_TERMINAL');

  return (
    <>
      {/* Corner decorations - Orange */}
      <div className="hud-corner hud-corner-tl" />
      <div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" />
      <div className="hud-corner hud-corner-br" />

      {/* Top bar */}
      <div
        className="fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-20 z-30"
        style={{ borderBottom: '1px solid rgba(0,0,0,0.1)' }}
      >
        {/* Left: Title */}
        <div className="flex items-center">
          <h1 className="text-lab-dark text-lg font-heading uppercase tracking-widest">
            {displayTitle}
          </h1>
        </div>

        {/* Right: Status indicator */}
        {showStatus && (
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-xs font-tech text-lab-gray uppercase">
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
        )}
      </div>

      {/* Bottom decorative line - Orange */}
      <div className="fixed bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-lab-orange to-transparent opacity-30 z-30" />
    </>
  );
}
