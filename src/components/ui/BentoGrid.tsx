'use client';

/**
 * Bento Grid System - Cyber-Minimalist Dashboard Layout
 * Implements asymmetric card catalog feel with glassmorphism 2.0
 */

import { ReactNode, forwardRef, useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

// ============================================
// BENTO GRID CONTAINER
// ============================================

interface BentoGridProps {
  children: ReactNode;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
}

const gapSizes = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
};

export function BentoGrid({ 
  children, 
  className,
  columns = 4,
  gap = 'md'
}: BentoGridProps) {
  const colClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-4',
  };

  return (
    <div 
      className={cn(
        'grid',
        colClasses[columns],
        gapSizes[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

// ============================================
// BENTO CARD - Glassmorphism 2.0
// ============================================

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  span?: 'default' | 'hero' | 'wide' | 'tall';
  glowOnHover?: boolean;
  interactive?: boolean;
  onClick?: () => void;
}

const spanClasses = {
  default: '',
  hero: 'md:col-span-2 md:row-span-2',
  wide: 'md:col-span-2',
  tall: 'md:row-span-2',
};

export const BentoCard = forwardRef<HTMLDivElement, BentoCardProps>(
  ({ children, className, span = 'default', glowOnHover = false, interactive = false, onClick }, ref) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);
    
    // Mouse position for glow effect
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    
    const handleMouseMove = (e: React.MouseEvent) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    return (
      <motion.div
        ref={cardRef}
        className={cn(
          'relative overflow-hidden rounded-xl',
          'bg-white/[0.02] backdrop-blur-xl',
          'border border-white/[0.08]',
          'transition-all duration-300 ease-out',
          spanClasses[span],
          interactive && 'cursor-pointer',
          className
        )}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
        whileHover={interactive ? { scale: 1.01 } : undefined}
        whileTap={interactive ? { scale: 0.99 } : undefined}
      >
        {/* Top highlight border - simulates overhead lighting */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        {/* Hover glow effect */}
        {glowOnHover && (
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(600px circle at ${mouseX}px ${mouseY}px, rgba(6, 182, 212, 0.1), transparent 40%)`,
            }}
            animate={{ opacity: isHovered ? 1 : 0 }}
          />
        )}
        
        {/* Border glow on hover */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-xl"
          style={{
            boxShadow: isHovered 
              ? '0 0 0 1px rgba(6, 182, 212, 0.3), 0 0 30px rgba(6, 182, 212, 0.1)' 
              : 'none',
          }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
        
        {children}
      </motion.div>
    );
  }
);

BentoCard.displayName = 'BentoCard';

// ============================================
// BENTO CARD HEADER
// ============================================

interface BentoCardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function BentoCardHeader({ 
  title, 
  subtitle, 
  icon, 
  action,
  className 
}: BentoCardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between p-4 pb-0', className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-neutral-400">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-sm font-medium text-neutral-100">{title}</h3>
          {subtitle && (
            <p className="text-xs text-neutral-500">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ============================================
// BENTO CARD CONTENT
// ============================================

interface BentoCardContentProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const contentPadding = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function BentoCardContent({ 
  children, 
  className,
  padding = 'md'
}: BentoCardContentProps) {
  return (
    <div className={cn(contentPadding[padding], className)}>
      {children}
    </div>
  );
}

// ============================================
// METRIC CARD
// ============================================

interface MetricCardProps {
  label: string;
  value: string | number;
  suffix?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: ReactNode;
  className?: string;
}

export function MetricCard({
  label,
  value,
  suffix,
  trend,
  trendValue,
  icon,
  className,
}: MetricCardProps) {
  const trendColors = {
    up: 'text-emerald-400',
    down: 'text-red-400',
    neutral: 'text-neutral-500',
  };

  return (
    <BentoCard className={className} glowOnHover>
      <BentoCardContent padding="md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              {label}
            </p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-semibold tabular-nums text-neutral-100">
                {value}
              </span>
              {suffix && (
                <span className="text-sm text-neutral-500">{suffix}</span>
              )}
            </div>
            {trend && trendValue && (
              <p className={cn('mt-1 text-xs', trendColors[trend])}>
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
              </p>
            )}
          </div>
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-cyan-400">
              {icon}
            </div>
          )}
        </div>
      </BentoCardContent>
    </BentoCard>
  );
}

// ============================================
// STATUS INDICATOR
// ============================================

interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'pending';
  label?: string;
  showPulse?: boolean;
  className?: string;
}

export function StatusIndicator({ 
  status, 
  label, 
  showPulse = true,
  className 
}: StatusIndicatorProps) {
  const statusColors = {
    online: 'bg-emerald-500',
    offline: 'bg-red-500',
    pending: 'bg-amber-500',
  };

  const statusLabels = {
    online: 'Online',
    offline: 'Offline',
    pending: 'Pending',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="relative">
        <div className={cn('h-2 w-2 rounded-full', statusColors[status])} />
        {showPulse && (
          <div 
            className={cn(
              'absolute inset-0 rounded-full animate-ping',
              statusColors[status],
              'opacity-75'
            )} 
          />
        )}
      </div>
      <span className="text-xs text-neutral-400">
        {label || statusLabels[status]}
      </span>
    </div>
  );
}

// ============================================
// ACTIVITY LOG ITEM
// ============================================

interface ActivityLogItemProps {
  timestamp: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  className?: string;
}

export function ActivityLogItem({
  timestamp,
  message,
  type = 'info',
  className,
}: ActivityLogItemProps) {
  const typeColors = {
    info: 'text-neutral-400',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    error: 'text-red-400',
  };

  return (
    <div className={cn('flex gap-3 py-2', className)}>
      <span className="shrink-0 font-mono text-xs text-neutral-600">
        {timestamp}
      </span>
      <span className={cn('text-sm', typeColors[type])}>
        {message}
      </span>
    </div>
  );
}

// ============================================
// ACTIVITY LOG CARD
// ============================================

interface ActivityLogCardProps {
  title?: string;
  logs: ActivityLogItemProps[];
  maxHeight?: string;
  className?: string;
}

export function ActivityLogCard({
  title = 'Activity Log',
  logs,
  maxHeight = '300px',
  className,
}: ActivityLogCardProps) {
  return (
    <BentoCard span="tall" className={className}>
      <BentoCardHeader title={title} />
      <BentoCardContent padding="sm">
        <div 
          className="divide-y divide-white/5 overflow-y-auto"
          style={{ maxHeight }}
        >
          {logs.map((log, index) => (
            <ActivityLogItem key={index} {...log} />
          ))}
        </div>
      </BentoCardContent>
    </BentoCard>
  );
}
