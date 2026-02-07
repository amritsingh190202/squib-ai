'use client';

// Glassmorphic card component - Cyber-Minimalist Design System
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
  cyan: 'hover:shadow-[0_0_40px_rgba(6,182,212,0.15)]',
  violet: 'hover:shadow-[0_0_40px_rgba(124,58,237,0.15)]',
  blue: 'hover:shadow-[0_0_40px_rgba(59,130,246,0.15)]',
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
        // Glassmorphism 2.0
        'rounded-xl backdrop-blur-xl',
        'bg-white/[0.02] border border-white/[0.08]',
        // Top highlight
        'border-t-white/[0.15]',
        paddingSizes[padding],
        glowOnHover && glowColors[glowColor],
        interactive && 'cursor-pointer transition-all duration-300',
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
        'rounded-xl backdrop-blur-xl',
        'bg-white/[0.02] border border-white/[0.08]',
        'border-t-white/[0.15]',
        paddingSizes[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
