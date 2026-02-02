'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

interface BackButtonProps {
  onClick?: () => void;
  label?: string;
}

export default function BackButton({ onClick, label = '뒤로' }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      router.back();
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className="fixed bottom-8 left-8 flex items-center gap-2 px-4 py-2
                 border-2 border-cyber-gray text-cyber-gray-light font-mono text-sm
                 hover:border-cyber-cyan hover:text-cyber-cyan
                 transition-colors duration-200 z-40"
      style={{
        clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px)',
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 19l-7-7m0 0l7-7m-7 7h18"
        />
      </svg>
      <span>{label}</span>
    </motion.button>
  );
}
