'use client';

// Chat page with history sidebar - Cyber-Minimalist Design
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PanelLeftClose, PanelLeft } from 'lucide-react';
import { MainLayout } from '@/components/layout';
import { ChatInterface, ChatHistory } from '@/components/chat';
import { useChatSessions } from '@/lib/db-hooks';
import { cn } from '@/lib/utils';

export default function ChatPage() {
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isHistoryCollapsed, setIsHistoryCollapsed] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch sessions from database
  const { 
    sessions, 
    loading: sessionsLoading,
    deleteSession,
    refresh: refreshSessions 
  } = useChatSessions('chat');

  // Initialize with latest session on first load
  if (!isInitialized && sessions && sessions.length > 0 && !currentSessionId) {
    setCurrentSessionId(sessions[0].id);
    setIsInitialized(true);
  } else if (!isInitialized && sessions && sessions.length === 0) {
    setIsInitialized(true);
  }

  // Handle selecting a session
  const handleSelectSession = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
  }, []);

  // Handle creating a new chat
  const handleNewChat = useCallback(async () => {
    // Clear current session to start fresh
    setCurrentSessionId(null);
  }, []);

  // Handle deleting a session
  const handleDeleteSession = useCallback(async (sessionId: string) => {
    await deleteSession(sessionId);
    // If deleted the current session, switch to another or clear
    if (sessionId === currentSessionId) {
      const remaining = sessions.filter(s => s.id !== sessionId);
      setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  }, [deleteSession, currentSessionId, sessions]);

  // Handle session change from ChatInterface (when new session is created)
  const handleSessionChange = useCallback((sessionId: string | null) => {
    setCurrentSessionId(sessionId);
    if (sessionId) {
      refreshSessions();
    }
  }, [refreshSessions]);

  return (
    <MainLayout title="Chat" hideTitle>
      <div className="relative flex h-[calc(100vh-64px)] overflow-hidden group w-full">
        {/* History Sidebar */}
        <ChatHistory
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
          isLoading={sessionsLoading}
          isCollapsed={isHistoryCollapsed}
          onToggleCollapse={() => setIsHistoryCollapsed(!isHistoryCollapsed)}
        />

        {/* Toggle button for collapsed state */}
        <AnimatePresence>
          {isHistoryCollapsed && (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onClick={() => setIsHistoryCollapsed(false)}
              className={cn(
                "absolute left-3 top-3 z-20",
                "flex h-9 w-9 items-center justify-center rounded-xl",
                "bg-white/[0.04] border border-white/[0.08] text-neutral-500 hover:text-white",
                "transition-colors hover:bg-white/[0.08]"
              )}
            >
              <PanelLeft className="h-5 w-5" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Main Chat Area */}
        <motion.div 
          className="flex-1 relative min-w-0 overflow-hidden"
          layout
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {/* Collapse button when sidebar is open */}
          {!isHistoryCollapsed && (
            <button
              onClick={() => setIsHistoryCollapsed(true)}
              className={cn(
                "absolute left-3 top-3 z-20",
                "flex h-9 w-9 items-center justify-center rounded-xl",
                "bg-white/[0.04] border border-white/[0.08] text-neutral-500 hover:text-white",
                "transition-all hover:bg-white/[0.08]",
                "opacity-0 group-hover:opacity-100"
              )}
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>
          )}

          {/* Chat Interface with fade transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSessionId || 'new'}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.5 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <ChatInterface 
                sessionId={currentSessionId}
                onSessionChange={handleSessionChange}
                externalSessions={true}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </MainLayout>
  );
}
