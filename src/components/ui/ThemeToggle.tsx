'use client';

/**
 * ThemeToggle - Animated Dark/Light Mode Switch
 * Floating pill switch with spring-physics animation
 * and smooth SVG icon transitions.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/lib/theme-context';
import { cn } from '@/lib/utils';

// ============================================
// ICON COMPONENTS
// ============================================

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

// ============================================
// ANIMATION VARIANTS
// ============================================

const thumbVariants = {
  light: {
    x: 2,
  },
  dark: {
    x: 26,
  },
};

const iconVariants = {
  initial: {
    scale: 0,
    rotate: -180,
    opacity: 0,
  },
  animate: {
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 20,
    },
  },
  exit: {
    scale: 0,
    rotate: 180,
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  },
};

// ============================================
// MAIN COMPONENT - PILL SWITCH
// ============================================

interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function ThemeToggle({
  className,
  size = 'md',
  showLabel = false,
}: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const sizeConfig = {
    sm: {
      track: 'w-12 h-6',
      thumb: 'w-5 h-5',
      icon: 'w-3 h-3',
      thumbX: { light: 2, dark: 22 },
    },
    md: {
      track: 'w-14 h-7',
      thumb: 'w-6 h-6',
      icon: 'w-3.5 h-3.5',
      thumbX: { light: 2, dark: 26 },
    },
    lg: {
      track: 'w-16 h-8',
      thumb: 'w-7 h-7',
      icon: 'w-4 h-4',
      thumbX: { light: 2, dark: 30 },
    },
  };

  const config = sizeConfig[size];

  // Prevent hydration mismatch - render placeholder until mounted
  if (!mounted) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <div className={cn(
          'relative rounded-full',
          config.track,
          'bg-neutral-800 border border-neutral-700'
        )} />
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {showLabel && (
        <motion.span
          className="text-sm font-medium text-neutral-500 dark:text-neutral-400"
          initial={false}
          animate={{ opacity: 1 }}
        >
          {isDark ? 'Dark' : 'Light'}
        </motion.span>
      )}

      <motion.button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        onClick={toggleTheme}
        className={cn(
          // Base styles
          'relative rounded-full',
          config.track,
          // Light mode track
          'bg-slate-200 border border-slate-300',
          // Dark mode track
          'dark:bg-neutral-800 dark:border-neutral-700',
          // Focus states
          'focus-visible:outline-none focus-visible:ring-2',
          'focus-visible:ring-cyan-500 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-offset-neutral-900',
          // Transition
          'transition-colors duration-300'
        )}
        whileTap={{ scale: 0.95 }}
      >
        {/* Track glow effect (dark mode only) */}
        <motion.div
          className={cn(
            'absolute inset-0 rounded-full',
            'dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-violet-500/20'
          )}
          initial={false}
          animate={{
            opacity: isDark ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Thumb */}
        <motion.div
          className={cn(
            'absolute top-0.5 rounded-full',
            config.thumb,
            // Light mode thumb
            'bg-white shadow-md',
            // Dark mode thumb
            'dark:bg-neutral-900 dark:shadow-lg dark:shadow-black/20',
            // Flex for icon centering
            'flex items-center justify-center',
            // Border
            'border border-slate-200 dark:border-neutral-700'
          )}
          initial={false}
          animate={{
            x: isDark ? config.thumbX.dark : config.thumbX.light,
          }}
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 30,
          }}
        >
          {/* Animated Icon */}
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.div
                key="moon"
                variants={iconVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <MoonIcon className={cn(config.icon, 'text-cyan-400')} />
              </motion.div>
            ) : (
              <motion.div
                key="sun"
                variants={iconVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <SunIcon className={cn(config.icon, 'text-amber-500')} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.button>
    </div>
  );
}

// ============================================
// FLOATING VARIANT
// ============================================

export function FloatingThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const isDark = resolvedTheme === 'dark';

  // Prevent hydration mismatch - don't render until mounted
  if (!mounted) {
    return null;
  }

  return (
    <motion.button
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
      className={cn(
        // Base styles
        'fixed bottom-6 right-6 z-50',
        'flex h-12 w-12 items-center justify-center rounded-full',
        // Glass effect
        'backdrop-blur-xl',
        // Light mode
        'bg-white/80 border border-slate-200 shadow-lg',
        // Dark mode
        'dark:bg-neutral-900/80 dark:border-neutral-700 dark:shadow-2xl',
        // Focus
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
        // Transition
        'transition-all duration-300',
        className
      )}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 25,
        delay: 0.5,
      }}
    >
      {/* Glow effect */}
      <motion.div
        className={cn(
          'absolute inset-0 rounded-full',
          'dark:bg-gradient-to-r dark:from-cyan-500/30 dark:to-violet-500/30'
        )}
        animate={{
          opacity: isDark ? [0.3, 0.6, 0.3] : 0,
          scale: isDark ? [1, 1.1, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ filter: 'blur(8px)', zIndex: -1 }}
      />

      {/* Icon */}
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.div
            key="moon"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <MoonIcon className="h-5 w-5 text-cyan-400" />
          </motion.div>
        ) : (
          <motion.div
            key="sun"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <SunIcon className="h-5 w-5 text-amber-500" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ============================================
// COMPACT VARIANT (for sidebar)
// ============================================

export function CompactThemeToggle({ 
  isExpanded = true,
  className 
}: { 
  isExpanded?: boolean;
  className?: string;
}) {
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const isDark = resolvedTheme === 'dark';

  // Prevent hydration mismatch - render placeholder until mounted
  if (!mounted) {
    return (
      <div className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 w-full',
        'text-neutral-500',
        className
      )}>
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
          <div className="h-5 w-5 rounded-full bg-neutral-700/50" />
        </div>
        {isExpanded && (
          <span className="flex-1 text-left text-sm font-medium text-neutral-600">
            Theme
          </span>
        )}
      </div>
    );
  }

  return (
    <motion.button
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2.5 w-full',
        'transition-all duration-200',
        // Light mode
        'text-slate-600 hover:bg-slate-100',
        // Dark mode
        'dark:text-neutral-500 dark:hover:bg-white/[0.04] dark:hover:text-neutral-300',
        className
      )}
      whileHover={{ x: isExpanded ? 4 : 0 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Icon Container */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="moon"
              variants={iconVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <MoonIcon className="h-5 w-5 text-cyan-400" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              variants={iconVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <SunIcon className="h-5 w-5 text-amber-500" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Label */}
      <AnimatePresence>
        {isExpanded && (
          <motion.span
            className="flex-1 text-left text-sm font-medium"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, delay: 0.1 }}
          >
            {isDark ? 'Dark Mode' : 'Light Mode'}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Tooltip for collapsed mode */}
      {!isExpanded && (
        <div className={cn(
          'absolute left-full ml-3 rounded-lg px-3 py-2',
          'bg-white border border-slate-200 shadow-lg',
          'dark:bg-neutral-900 dark:border-neutral-700',
          'opacity-0 pointer-events-none transition-opacity',
          'group-hover:opacity-100 whitespace-nowrap',
          'text-sm text-slate-700 dark:text-neutral-200 z-50'
        )}>
          {isDark ? 'Dark Mode' : 'Light Mode'}
          <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-white dark:border-r-neutral-900" />
        </div>
      )}
    </motion.button>
  );
}

export default ThemeToggle;
