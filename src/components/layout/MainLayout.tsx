'use client';

// Main layout component - Cyber-Minimalist Design System
// Theme-aware with light/dark mode support
import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { CyberSidebar, CursorTracker } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { pageTransitionVariants } from '@/lib/motion-variants';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  showHeader?: boolean;
  showSearch?: boolean;
  hideTitle?: boolean;
}

export function MainLayout({ 
  children, 
  title,
  showHeader = false,
  showSearch = true,
  hideTitle = false
}: MainLayoutProps) {
  const { sidebarExpanded } = useAppStore();
  
  return (
    <div className={cn(
      "min-h-screen transition-colors duration-300",
      // Dark mode
      "dark:bg-[#08090A]",
      // Light mode
      "bg-[#FAFAFA]"
    )}>
      {/* Cursor tracker glow (dark mode only) */}
      <div className="dark:block hidden">
        <CursorTracker />
      </div>
      
      {/* Cyber Sidebar */}
      <CyberSidebar />
      
      {/* Main content */}
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          sidebarExpanded ? 'ml-[240px]' : 'ml-[72px]'
        )}
      >
        {/* Optional Page Header */}
        {showHeader && title && !hideTitle && (
          <header className={cn(
            "sticky top-0 z-30 border-b backdrop-blur-xl",
            "dark:border-white/[0.06] dark:bg-[#08090A]/80",
            "border-slate-200 bg-white/80"
          )}>
            <div className="flex h-14 items-center px-6">
              <h1 className="text-lg font-semibold text-white dark:text-white light:text-slate-900">{title}</h1>
            </div>
          </header>
        )}
        
        <motion.div
          className="h-full"
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {children}
        </motion.div>
      </main>
      
      {/* Background gradient accents (dark mode only) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden dark:block hidden">
        {/* Top accent */}
        <div 
          className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/5"
          style={{ filter: 'blur(120px)' }}
        />
        {/* Bottom accent */}
        <div 
          className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-violet-500/5"
          style={{ filter: 'blur(120px)' }}
        />
      </div>
    </div>
  );
}
