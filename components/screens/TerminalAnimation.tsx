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
        return 'text-cyber-green';
      case 'error':
        return 'text-cyber-red';
      case 'highlight':
        return 'text-cyber-yellow';
      default:
        return 'text-cyber-green';
    }
  };

  return (
    <div
      className="bg-cyber-black border-2 border-cyber-green p-4 font-mono text-sm
                 h-[400px] overflow-y-auto"
      ref={containerRef}
      style={{
        boxShadow: '0 0 20px rgba(0, 255, 135, 0.2), inset 0 0 20px rgba(0, 255, 135, 0.05)',
      }}
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-cyber-gray">
        <div className="w-3 h-3 rounded-full bg-cyber-red" />
        <div className="w-3 h-3 rounded-full bg-cyber-yellow" />
        <div className="w-3 h-3 rounded-full bg-cyber-green" />
        <span className="ml-2 text-cyber-gray-light text-xs">DO:LAB TERMINAL</span>
      </div>

      {/* Terminal content */}
      <div className="space-y-1">
        {displayedLines.map((line, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={getLineColor(lines[index]?.type)}
          >
            <span className="text-cyber-cyan mr-2">&gt;</span>
            {line}
          </motion.div>
        ))}

        {/* Cursor */}
        {currentLineIndex < lines.length && (
          <div className={getLineColor(lines[currentLineIndex]?.type)}>
            <span className="text-cyber-cyan mr-2">&gt;</span>
            {displayedLines[currentLineIndex] || ''}
            <motion.span
              className="inline-block w-2 h-4 bg-cyber-green ml-0.5"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
