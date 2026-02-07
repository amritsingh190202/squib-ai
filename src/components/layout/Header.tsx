'use client';

// Header component with magnetic logo
import { motion } from 'framer-motion';
import { User, Bell, Search, Menu } from 'lucide-react';
import { Magnetic, IconButton, SearchInput } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface HeaderProps {
  title?: string;
  showSearch?: boolean;
}

export function Header({ title, showSearch = true }: HeaderProps) {
  const { sidebarExpanded, aiPodActive } = useAppStore();
  
  return (
    <header
      className={cn(
        'fixed right-0 top-0 z-30 h-16 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl',
        'flex items-center justify-between px-6',
        'transition-all duration-300',
        sidebarExpanded ? 'left-[280px]' : 'left-[80px]'
      )}
    >
      <div className="flex items-center gap-4">
        {/* Page title */}
        {title && (
          <motion.h1
            className="text-xl font-semibold text-white"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {title}
          </motion.h1>
        )}
        
        {/* AI Pod active indicator */}
        {aiPodActive && (
          <motion.div
            className="flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            <motion.div
              className="h-2 w-2 rounded-full bg-cyan-400"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [1, 0.7, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <span className="text-sm font-medium text-cyan-400">AI Pod Active</span>
          </motion.div>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        {/* Search */}
        {showSearch && (
          <motion.div
            className="hidden w-64 md:block"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <SearchInput placeholder="Search..." />
          </motion.div>
        )}
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          <Magnetic strength={0.2}>
            <IconButton
              icon={<Bell className="h-5 w-5" />}
              aria-label="Notifications"
              variant="ghost"
            />
          </Magnetic>
          
          <Magnetic strength={0.2}>
            <motion.button
              className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-white hover:bg-white/10"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600">
                <User className="h-4 w-4" />
              </div>
              <span className="hidden text-sm font-medium sm:block">Profile</span>
            </motion.button>
          </Magnetic>
        </div>
      </div>
    </header>
  );
}
