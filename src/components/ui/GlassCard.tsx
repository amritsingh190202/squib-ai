'use client';

// Glassmorphic card component with hover effects
import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { scaleVariants } from '@/lib/motion-variants';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  glowOnHover?: boolean;
  glowColor?: 'cyan' | 'violet' | 'blue';
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const glowColors = {
  cyan: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]',
  violet: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]',
  blue: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]',
};

const paddingSizes = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function GlassCard({
  children,
  className,
  glowOnHover = false,
  glowColor = 'cyan',
  interactive = false,
  padding = 'md',
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        'rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-xl',
        paddingSizes[padding],
        glowOnHover && glowColors[glowColor],
        interactive && 'cursor-pointer transition-shadow duration-300',
        className
      )}
      variants={interactive ? scaleVariants : undefined}
      initial={interactive ? 'hidden' : undefined}
      animate={interactive ? 'visible' : undefined}
      whileHover={interactive ? 'hover' : undefined}
      whileTap={interactive ? 'tap' : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// Simple card without motion for static content
export function Card({
  children,
  className,
  padding = 'md',
}: {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-xl',
        paddingSizes[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
