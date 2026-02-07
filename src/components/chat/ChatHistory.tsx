'use client';

// Chat History Panel - ChatGPT-like sidebar for managing chat sessions
import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  MoreHorizontal,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DbChatSession } from '@/lib/types';

interface ChatHistoryProps {
  sessions: DbChatSession[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  onDeleteSession: (sessionId: string) => void;
  isLoading?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ChatHistory({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isLoading = false,
  isCollapsed = false,
  onToggleCollapse,
}: ChatHistoryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Format timestamp to relative time
  const formatTime = useCallback((date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }, []);

  // Group sessions by date
  const groupedSessions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const groups: { label: string; sessions: DbChatSession[] }[] = [
      { label: 'Today', sessions: [] },
      { label: 'Yesterday', sessions: [] },
      { label: 'Previous 7 Days', sessions: [] },
      { label: 'Older', sessions: [] },
    ];

    sessions.forEach(session => {
      const sessionDate = new Date(session.updatedAt);
      sessionDate.setHours(0, 0, 0, 0);

      if (sessionDate.getTime() >= today.getTime()) {
        groups[0].sessions.push(session);
      } else if (sessionDate.getTime() >= yesterday.getTime()) {
        groups[1].sessions.push(session);
      } else if (sessionDate.getTime() >= weekAgo.getTime()) {
        groups[2].sessions.push(session);
      } else {
        groups[3].sessions.push(session);
      }
    });

    return groups.filter(g => g.sessions.length > 0);
  }, [sessions]);

  // Handle delete with confirmation
  const handleDelete = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setDeletingId(sessionId);
    try {
      await onDeleteSession(sessionId);
    } finally {
      setDeletingId(null);
    }
  };

  // Generate title from session or fallback
  const getSessionTitle = (session: DbChatSession) => {
    if (session.title && session.title !== 'New Chat') {
      return session.title;
    }
    return 'New conversation';
  };

  return (
    <motion.div
      className={cn(
        "relative h-full flex flex-col bg-slate-900/40 flex-shrink-0 border-r border-white/[0.03]",
        isCollapsed ? "w-0 overflow-hidden" : "w-72"
      )}
      initial={false}
      animate={{ width: isCollapsed ? 0 : 288 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Toggle button */}
      <button
        onClick={onToggleCollapse}
        className={cn(
          "absolute -right-4 top-4 z-10 flex h-8 w-8 items-center justify-center",
          "rounded-full bg-slate-800/80 text-slate-400 hover:text-white",
          "transition-all hover:bg-slate-700/80",
          "opacity-0 group-hover:opacity-100"
        )}
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>

      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            className="flex h-full flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* New Chat Button */}
            <div className="p-3">
              <motion.button
                onClick={onNewChat}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-4 py-3",
                  "bg-gradient-to-r from-cyan-500/10 to-violet-500/10",
                  "text-white transition-all duration-200",
                  "hover:from-cyan-500/20 hover:to-violet-500/20",
                  "group"
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <span className="font-medium">New Chat</span>
              </motion.button>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto px-2 pb-4">
              {/* Fade overlay top */}
              <div className="pointer-events-none sticky top-0 z-10 h-4 bg-gradient-to-b from-slate-900/40 to-transparent" />

              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                </div>
              ) : sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <MessageSquare className="mb-3 h-8 w-8 text-slate-600" />
                  <p className="text-sm text-slate-500">No conversations yet</p>
                  <p className="mt-1 text-xs text-slate-600">Start a new chat to begin</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedSessions.map((group) => (
                    <div key={group.label}>
                      {/* Group Label */}
                      <div className="mb-2 px-3">
                        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                          {group.label}
                        </span>
                      </div>

                      {/* Sessions */}
                      <div className="space-y-0.5">
                        {group.sessions.map((session) => (
                          <motion.div
                            key={session.id}
                            onClick={() => onSelectSession(session.id)}
                            onMouseEnter={() => setHoveredId(session.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            className={cn(
                              "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer",
                              "text-left transition-all duration-200",
                              currentSessionId === session.id
                                ? "bg-white/[0.08] text-white"
                                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                            )}
                            initial={false}
                            animate={{
                              backgroundColor: currentSessionId === session.id 
                                ? 'rgba(255,255,255,0.08)' 
                                : 'transparent'
                            }}
                          >
                            {/* Active indicator */}
                            {currentSessionId === session.id && (
                              <motion.div
                                className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 to-cyan-600"
                                layoutId="activeIndicator"
                                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                              />
                            )}

                            {/* Icon */}
                            <MessageSquare className={cn(
                              "h-4 w-4 flex-shrink-0 transition-colors",
                              currentSessionId === session.id ? "text-cyan-400" : "text-slate-500"
                            )} />

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <p className="truncate text-sm font-medium">
                                {getSessionTitle(session)}
                              </p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <Clock className="h-3 w-3 text-slate-600" />
                                <span className="text-xs text-slate-500">
                                  {formatTime(session.updatedAt)}
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            <AnimatePresence>
                              {(hoveredId === session.id || deletingId === session.id) && (
                                <motion.button
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  onClick={(e) => handleDelete(e, session.id)}
                                  disabled={deletingId === session.id}
                                  className={cn(
                                    "flex-shrink-0 rounded-lg p-1.5 transition-colors",
                                    "hover:bg-red-500/20 hover:text-red-400",
                                    deletingId === session.id && "opacity-50"
                                  )}
                                >
                                  {deletingId === session.id ? (
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
                                  ) : (
                                    <Trash2 className="h-4 w-4" />
                                  )}
                                </motion.button>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Fade overlay bottom */}
              <div className="pointer-events-none sticky bottom-0 z-10 h-4 bg-gradient-to-t from-slate-900/40 to-transparent" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
