'use client';

// Collapsible sidebar with magnetic icons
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
  Sparkles
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Magnetic } from '@/components/ui';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from '@/lib/constants';
import { sidebarVariants } from '@/lib/motion-variants';
import type { NavItemId } from '@/lib/types';

const iconMap = {
  MessageSquare,
  Presentation,
  FileText,
  Brain,
  Settings,
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarExpanded, toggleSidebar, aiPodActive } = useAppStore();

  const handleNavClick = (href: string, id: NavItemId) => {
    router.push(href);
  };

  const handleLogoClick = () => {
    router.push('/');
  };

  return (
    <motion.aside
      className="fixed left-0 top-0 z-40 h-screen border-r border-white/10 bg-slate-950/80 backdrop-blur-xl"
      variants={sidebarVariants}
      animate={sidebarExpanded ? 'expanded' : 'collapsed'}
      initial={false}
    >
      <div className="flex h-full flex-col">
        {/* Logo - Clickable to go home */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Magnetic strength={0.2}>
            <motion.button
              onClick={handleLogoClick}
              className="flex items-center gap-2 cursor-pointer"
              whileHover={{ scale: 1.02 }}
            >
              <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600">
                <Sparkles className="h-5 w-5 text-white" />
                <motion.div
                  className="absolute inset-0 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500"
                  animate={{
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ filter: 'blur(8px)', zIndex: -1 }}
                />
              </div>
              <AnimatePresence>
                {sidebarExpanded && (
                  <motion.span
                    className="text-lg font-bold text-white"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    Squib AI
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </Magnetic>

          <motion.button
            onClick={toggleSidebar}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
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
          {NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap];
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const isAIPod = item.id === 'ai-pod';

            return (
              <Magnetic key={item.id} strength={0.15} disabled={!sidebarExpanded}>
                <motion.button
                  onClick={() => handleNavClick(item.href, item.id)}
                  className={cn(
                    'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5',
                    'transition-colors duration-200',
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white',
                    isAIPod && aiPodActive && 'ring-1 ring-cyan-500/50'
                  )}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="relative">
                    <Icon className={cn(
                      'h-5 w-5 transition-colors',
                      isActive && 'text-cyan-400',
                      isAIPod && aiPodActive && 'text-cyan-400'
                    )} />

                    {/* Active indicator glow */}
                    {(isActive || (isAIPod && aiPodActive)) && (
                      <motion.div
                        className="absolute inset-0 rounded-full bg-cyan-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.3 }}
                        style={{ filter: 'blur(8px)' }}
                      />
                    )}
                  </div>

                  <AnimatePresence>
                    {sidebarExpanded && (
                      <motion.span
                        className="flex-1 text-left text-sm font-medium"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* AI Pod active badge */}
                  {isAIPod && aiPodActive && sidebarExpanded && (
                    <motion.span
                      className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-400"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      Active
                    </motion.span>
                  )}

                  {/* Active bar */}
                  {isActive && (
                    <motion.div
                      className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-cyan-400"
                      layoutId="activeNavIndicator"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </motion.button>
              </Magnetic>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-3">
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.div
                className="rounded-lg bg-gradient-to-r from-cyan-500/10 to-violet-500/10 p-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <p className="text-xs text-slate-400">
                  Powered by
                </p>
                <p className="text-sm font-medium text-white">
                  Google Gemini AI
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
