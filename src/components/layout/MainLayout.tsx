'use client';

// Main layout component
import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CursorTracker } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { pageTransitionVariants } from '@/lib/motion-variants';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
  showHeader?: boolean;
  showSearch?: boolean;
}

export function MainLayout({ 
  children, 
  title,
  showHeader = true,
  showSearch = true 
}: MainLayoutProps) {
  const { sidebarExpanded } = useAppStore();
  
  return (
    <div className="min-h-screen bg-[#020617]">
      {/* Cursor tracker glow */}
      <CursorTracker />
      
      {/* Sidebar */}
      <Sidebar />
      
      {/* Header */}
      {showHeader && <Header title={title} showSearch={showSearch} />}
      
      {/* Main content */}
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          showHeader ? 'pt-16' : '',
          sidebarExpanded ? 'pl-[280px]' : 'pl-[80px]'
        )}
      >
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
      
      {/* Background gradient accents */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Top right accent */}
        <div 
          className="absolute -right-40 -top-40 h-80 w-80 rounded-full bg-violet-600/10"
          style={{ filter: 'blur(100px)' }}
        />
        {/* Bottom left accent */}
        <div 
          className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-cyan-600/10"
          style={{ filter: 'blur(100px)' }}
        />
      </div>
    </div>
  );
}
