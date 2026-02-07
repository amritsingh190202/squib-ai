'use client';

/**
 * Terminal Card Component - Central Feature
 * Cyber-Minimalist design with blinking cursor and distinct input/output zones
 */

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal as TerminalIcon, Play, Loader2, Copy, Check, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================
// TYPES
// ============================================

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
  content: string;
  timestamp?: Date;
}

interface TerminalCardProps {
  className?: string;
  onSubmit?: (command: string) => Promise<string>;
  placeholder?: string;
  initialLines?: TerminalLine[];
  title?: string;
  showHeader?: boolean;
  isProcessing?: boolean;
}

// ============================================
// BLINKING CURSOR
// ============================================

function BlinkingCursor() {
  return (
    <motion.span
      className="inline-block h-5 w-[2px] bg-cyan-400 ml-0.5"
      animate={{ opacity: [1, 0] }}
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
    />
  );
}

// ============================================
// TERMINAL HEADER
// ============================================

interface TerminalHeaderProps {
  title: string;
  onClear?: () => void;
}

function TerminalHeader({ title, onClear }: TerminalHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
      <div className="flex items-center gap-3">
        {/* Traffic Light Dots */}
        <div className="flex gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500/80 transition-colors hover:bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-amber-500/80 transition-colors hover:bg-amber-400" />
          <div className="h-3 w-3 rounded-full bg-emerald-500/80 transition-colors hover:bg-emerald-400" />
        </div>
        
        {/* Title */}
        <div className="flex items-center gap-2 text-neutral-400">
          <TerminalIcon className="h-4 w-4" />
          <span className="text-sm font-medium">{title}</span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-2">
        {onClear && (
          <button
            onClick={onClear}
            className="rounded-md p-1.5 text-neutral-500 transition-colors hover:bg-white/5 hover:text-neutral-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================
// TERMINAL LINE RENDERER
// ============================================

interface TerminalLineProps {
  line: TerminalLine;
  isLatest?: boolean;
}

function TerminalLineRenderer({ line, isLatest }: TerminalLineProps) {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(line.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const typeStyles = {
    input: 'text-neutral-100',
    output: 'text-neutral-400',
    error: 'text-red-400',
    success: 'text-emerald-400',
    system: 'text-cyan-400 italic',
  };

  const typePrefix = {
    input: '❯',
    output: '',
    error: '✗',
    success: '✓',
    system: '⚡',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group flex items-start gap-2 py-1.5"
    >
      {/* Prefix */}
      <span className={cn(
        'select-none font-mono text-sm',
        line.type === 'input' ? 'text-cyan-400' : typeStyles[line.type]
      )}>
        {typePrefix[line.type]}
      </span>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <pre className={cn(
          'font-mono text-sm whitespace-pre-wrap break-words',
          typeStyles[line.type]
        )}>
          {line.content}
          {isLatest && line.type === 'input' && <BlinkingCursor />}
        </pre>
      </div>
      
      {/* Copy Button */}
      {line.content && (
        <button
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-1 hover:bg-white/5"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-neutral-500" />
          )}
        </button>
      )}
    </motion.div>
  );
}

// ============================================
// TERMINAL INPUT
// ============================================

interface TerminalInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isProcessing: boolean;
  placeholder?: string;
}

function TerminalInput({ 
  value, 
  onChange, 
  onSubmit, 
  isProcessing,
  placeholder = 'Type a command...'
}: TerminalInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isProcessing) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="flex items-center gap-3 border-t border-white/[0.06] bg-black/20 px-4 py-3">
      {/* Prompt */}
      <span className="text-cyan-400 font-mono text-sm select-none">❯</span>
      
      {/* Input Field */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={isProcessing}
        className={cn(
          'flex-1 bg-transparent font-mono text-sm text-neutral-100',
          'placeholder:text-neutral-600 focus:outline-none',
          'disabled:opacity-50'
        )}
      />
      
      {/* Submit Button */}
      <motion.button
        onClick={onSubmit}
        disabled={isProcessing || !value.trim()}
        className={cn(
          'flex items-center gap-2 rounded-lg px-3 py-1.5',
          'bg-cyan-500/10 text-cyan-400 text-sm font-medium',
          'border border-cyan-500/20',
          'transition-all duration-200',
          'hover:bg-cyan-500/20 hover:border-cyan-500/40',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus:outline-none focus:ring-2 focus:ring-cyan-500/50'
        )}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Play className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">Run</span>
      </motion.button>
    </div>
  );
}

// ============================================
// MAIN TERMINAL CARD
// ============================================

export function TerminalCard({
  className,
  onSubmit,
  placeholder = 'Ask Squib AI anything...',
  initialLines = [],
  title = 'Squib AI Terminal',
  showHeader = true,
  isProcessing: externalProcessing,
}: TerminalCardProps) {
  const [lines, setLines] = useState<TerminalLine[]>(initialLines);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = useCallback(async () => {
    if (!input.trim() || isProcessing) return;

    const inputLine: TerminalLine = {
      id: Date.now().toString(),
      type: 'input',
      content: input.trim(),
      timestamp: new Date(),
    };

    setLines(prev => [...prev, inputLine]);
    setInput('');
    setIsProcessing(true);

    try {
      if (onSubmit) {
        const response = await onSubmit(input.trim());
        const outputLine: TerminalLine = {
          id: (Date.now() + 1).toString(),
          type: 'output',
          content: response,
          timestamp: new Date(),
        };
        setLines(prev => [...prev, outputLine]);
      }
    } catch (error) {
      const errorLine: TerminalLine = {
        id: (Date.now() + 1).toString(),
        type: 'error',
        content: error instanceof Error ? error.message : 'An error occurred',
        timestamp: new Date(),
      };
      setLines(prev => [...prev, errorLine]);
    } finally {
      setIsProcessing(false);
    }
  }, [input, isProcessing, onSubmit]);

  const handleClear = useCallback(() => {
    setLines([]);
  }, []);

  return (
    <div className={cn(
      'flex flex-col overflow-hidden rounded-xl',
      'bg-[#0a0b0c] border border-white/[0.06]',
      className
    )}>
      {/* Header */}
      {showHeader && (
        <TerminalHeader title={title} onClear={handleClear} />
      )}
      
      {/* Output Zone */}
      <div
        ref={outputRef}
        className="flex-1 overflow-y-auto px-4 py-3 min-h-[200px] max-h-[400px]"
      >
        <AnimatePresence mode="popLayout">
          {lines.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-full items-center justify-center"
            >
              <p className="text-sm text-neutral-600 font-mono">
                // Ready for input...
              </p>
            </motion.div>
          ) : (
            lines.map((line, index) => (
              <TerminalLineRenderer
                key={line.id}
                line={line}
                isLatest={index === lines.length - 1}
              />
            ))
          )}
        </AnimatePresence>
        
        {/* Processing indicator */}
        {(isProcessing || externalProcessing) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 py-2"
          >
            <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
            <span className="text-sm text-neutral-500 font-mono">Processing...</span>
          </motion.div>
        )}
      </div>
      
      {/* Input Zone */}
      <TerminalInput
        value={input}
        onChange={setInput}
        onSubmit={handleSubmit}
        isProcessing={isProcessing || !!externalProcessing}
        placeholder={placeholder}
      />
    </div>
  );
}

// ============================================
// MINI TERMINAL (For smaller cells)
// ============================================

interface MiniTerminalProps {
  lines: { content: string; type: 'input' | 'output' | 'error' }[];
  className?: string;
}

export function MiniTerminal({ lines, className }: MiniTerminalProps) {
  return (
    <div className={cn(
      'rounded-lg bg-black/30 border border-white/[0.04] p-3 font-mono text-xs',
      className
    )}>
      {lines.slice(-5).map((line, index) => (
        <div key={index} className="flex gap-2 py-0.5">
          <span className={cn(
            line.type === 'input' ? 'text-cyan-400' : 
            line.type === 'error' ? 'text-red-400' : 'text-neutral-500'
          )}>
            {line.type === 'input' ? '❯' : line.type === 'error' ? '✗' : ''}
          </span>
          <span className={cn(
            line.type === 'input' ? 'text-neutral-200' :
            line.type === 'error' ? 'text-red-400' : 'text-neutral-400'
          )}>
            {line.content}
          </span>
        </div>
      ))}
    </div>
  );
}
