'use client';

export default function Scanlines() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {/* Scanline pattern */}
      <div
        className="absolute inset-0"
        style={{
          background: `repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.1) 0px,
            rgba(0, 0, 0, 0.1) 1px,
            transparent 1px,
            transparent 2px
          )`,
        }}
      />

      {/* Moving scanline */}
      <div
        className="absolute inset-x-0 h-32"
        style={{
          background: `linear-gradient(
            to bottom,
            transparent 0%,
            rgba(0, 229, 255, 0.03) 50%,
            transparent 100%
          )`,
          animation: 'scanline 8s linear infinite',
        }}
      />

      {/* Vignette effect */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse at center,
            transparent 0%,
            transparent 60%,
            rgba(0, 0, 0, 0.4) 100%
          )`,
        }}
      />
    </div>
  );
}
