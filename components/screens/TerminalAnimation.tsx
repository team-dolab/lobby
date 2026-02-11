'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface TerminalLine {
  text: string;
  delay?: number;
  type?: 'normal' | 'success' | 'error' | 'highlight';
}

interface TerminalAnimationProps {
  lines: TerminalLine[];
  onComplete?: () => void;
  autoStart?: boolean;
  typingSpeed?: number;
}

export default function TerminalAnimation({
  lines,
  onComplete,
  autoStart = true,
  typingSpeed = 30,
}: TerminalAnimationProps) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(autoStart);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isTyping || currentLineIndex >= lines.length) {
      if (currentLineIndex >= lines.length && onComplete) {
        onComplete();
      }
      return;
    }

    const currentLine = lines[currentLineIndex];
    const lineText = currentLine.text;

    if (currentCharIndex < lineText.length) {
      const timer = setTimeout(() => {
        setDisplayedLines((prev) => {
          const newLines = [...prev];
          newLines[currentLineIndex] = lineText.slice(0, currentCharIndex + 1);
          return newLines;
        });
        setCurrentCharIndex((prev) => prev + 1);
      }, typingSpeed);

      return () => clearTimeout(timer);
    } else {
      // Line complete, move to next
      const delay = currentLine.delay || 200;
      const timer = setTimeout(() => {
        setCurrentLineIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [isTyping, currentLineIndex, currentCharIndex, lines, typingSpeed, onComplete]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [displayedLines]);

  const getLineColor = (type?: string) => {
    switch (type) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'highlight':
        return 'text-lab-orange';
      default:
        return 'text-white';
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black flex flex-col items-center justify-center p-8"
      ref={containerRef}
    >
      {/* Terminal content */}
      <div className="max-w-2xl w-full space-y-2 font-tech text-lg">
        {/* 완료된 줄만 렌더링 (현재 타이핑 중인 줄 제외) */}
        {displayedLines.slice(0, currentLineIndex).map((line, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={getLineColor(lines[index]?.type)}
          >
            <span className="text-lab-orange mr-2">&gt;</span>
            {line}
          </motion.div>
        ))}

        {/* 현재 타이핑 중인 줄 + 커서 */}
        {currentLineIndex < lines.length && (
          <div className={getLineColor(lines[currentLineIndex]?.type)}>
            <span className="text-lab-orange mr-2">&gt;</span>
            {displayedLines[currentLineIndex] || ''}
            <motion.span
              className="inline-block w-3 h-5 bg-lab-orange ml-0.5"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
