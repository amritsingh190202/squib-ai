'use client';

/**
 * CyberSidebar - Collapsible Navigation
 * Frosted glass background with distinct icon-only mode
 * Theme-aware styling for light/dark modes
 */

import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Presentation,
  FileText,
  Brain,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Home,
  Zap,
  Activity,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { StatusIndicator } from './BentoGrid';
import { CompactThemeToggle } from './ThemeToggle';

// ============================================
// NAVIGATION ITEMS
// ============================================

const navItems = [
  { id: 'home', label: 'Dashboard', icon: Home, href: '/' },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare, href: '/chat' },
  { id: 'presentations', label: 'Presentations', icon: Presentation, href: '/presentations' },
  { id: 'documents', label: 'Documents', icon: FileText, href: '/documents' },
  { id: 'ai-pod', label: 'AI Pod', icon: Brain, href: '/ai-pod' },
  { id: 'settings', label: 'Settings', icon: Settings, href: '/settings' },
];

// ============================================
// SIDEBAR VARIANTS
// ============================================

const sidebarVariants = {
  expanded: {
    width: 240,
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const },
  },
  collapsed: {
    width: 72,
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const },
  },
};

const itemVariants = {
  expanded: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, delay: 0.1 },
  },
  collapsed: {
    opacity: 0,
    x: -10,
    transition: { duration: 0.1 },
  },
};

// ============================================
// NAV ITEM COMPONENT
// ============================================

interface NavItemProps {
  item: typeof navItems[0];
  isActive: boolean;
  isExpanded: boolean;
  hasIndicator?: boolean;
  onClick: () => void;
}

function NavItem({ item, isActive, isExpanded, hasIndicator, onClick }: NavItemProps) {
  const Icon = item.icon;

  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5',
        'transition-all duration-200',
        isActive
          ? 'bg-white/[0.08] text-white'
          : 'text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-300'
      )}
      whileHover={{ x: isExpanded ? 4 : 0 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Icon Container */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
        <Icon className={cn(
          'h-5 w-5 transition-colors',
          isActive ? 'text-cyan-400' : ''
        )} />
        
        {/* Active glow */}
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-lg bg-cyan-400/20"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ filter: 'blur(8px)' }}
          />
        )}
        
        {/* Indicator dot (for AI Pod active, etc.) */}
        {hasIndicator && (
          <motion.div
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-cyan-400"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          />
        )}
      </div>

      {/* Label */}
      <AnimatePresence>
        {isExpanded && (
          <motion.span
            className="flex-1 text-left text-sm font-medium"
            variants={itemVariants}
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Active indicator bar */}
      {isActive && (
        <motion.div
          className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 to-violet-500"
          layoutId="activeNavBar"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}

      {/* Hover tooltip for collapsed mode */}
      {!isExpanded && (
        <div className={cn(
          'absolute left-full ml-3 rounded-lg px-3 py-2',
          'bg-neutral-900 border border-white/10',
          'opacity-0 pointer-events-none transition-opacity',
          'group-hover:opacity-100 whitespace-nowrap',
          'text-sm text-neutral-200 z-50'
        )}>
          {item.label}
          <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-neutral-900" />
        </div>
      )}
    </motion.button>
  );
}

// ============================================
// MAIN SIDEBAR COMPONENT
// ============================================

export function CyberSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarExpanded, toggleSidebar, aiPodActive } = useAppStore();

  const handleNavClick = (href: string) => {
    router.push(href);
  };

  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen',
        // Dark mode
        'dark:bg-[#0a0b0c]/80 dark:backdrop-blur-2xl dark:border-white/[0.06]',
        // Light mode
        'bg-white/95 backdrop-blur-xl border-slate-200',
        'border-r',
        'flex flex-col',
        'transition-colors duration-300'
      )}
      variants={sidebarVariants}
      animate={sidebarExpanded ? 'expanded' : 'collapsed'}
      initial={false}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.06] dark:border-white/[0.06] light:border-slate-200 px-4">
        <motion.button
          onClick={() => router.push('/')}
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          {/* Logo */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/20 dark:shadow-cyan-500/20 light:shadow-cyan-500/30">
            <Sparkles className="h-5 w-5 text-white" />
            
            {/* Animated glow */}
            <motion.div
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500"
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ filter: 'blur(12px)', zIndex: -1 }}
            />
          </div>

          {/* Brand Name */}
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-lg font-bold text-white">Squib</span>
                <span className="text-lg font-bold text-cyan-400">AI</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Collapse Toggle */}
        <motion.button
          onClick={toggleSidebar}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            'text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-300',
            'transition-colors'
          )}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {sidebarExpanded ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));
          const hasIndicator = item.id === 'ai-pod' && aiPodActive;

          return (
            <NavItem
              key={item.id}
              item={item}
              isActive={isActive}
              isExpanded={sidebarExpanded}
              hasIndicator={hasIndicator}
              onClick={() => handleNavClick(item.href)}
            />
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-white/[0.06] dark:border-white/[0.06] light:border-slate-200 p-3 space-y-2">
        {/* Theme Toggle */}
        <CompactThemeToggle isExpanded={sidebarExpanded} />
        
        {/* API Status */}
        <div className={cn(
          'flex items-center justify-between rounded-lg p-3',
          'bg-white/[0.02] dark:bg-white/[0.02]',
          'light:bg-slate-50'
        )}>
          <div className="flex items-center gap-3">
            <Activity className="h-4 w-4 text-neutral-500 dark:text-neutral-500 light:text-slate-400" />
            <AnimatePresence>
              {sidebarExpanded && (
                <motion.span
                  className="text-xs text-neutral-500 dark:text-neutral-500 light:text-slate-500"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  API Status
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <StatusIndicator status="online" showPulse />
        </div>

        {/* Powered By */}
        <AnimatePresence>
          {sidebarExpanded && (
            <motion.div
              className={cn(
                "mt-3 rounded-lg p-3",
                "bg-gradient-to-r from-cyan-500/5 to-violet-500/5",
                "dark:from-cyan-500/5 dark:to-violet-500/5",
                "light:from-cyan-500/10 light:to-violet-500/10"
              )}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-cyan-400 dark:text-cyan-400 light:text-cyan-600" />
                <div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-500 light:text-slate-500">Powered by</p>
                  <p className="text-sm font-medium text-neutral-300 dark:text-neutral-300 light:text-slate-700">Google Gemini</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
