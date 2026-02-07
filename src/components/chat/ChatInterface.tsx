'use client';

// Modern minimal chat interface with clean styling and database persistence
import { useState, useRef, useEffect, FormEvent, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Sparkles, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChatSessions, useMessages } from '@/lib/db-hooks';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  sessionId?: string | null;
  onSessionChange?: (sessionId: string | null) => void;
  externalSessions?: boolean; // If true, don't manage sessions internally
}

// Simple markdown renderer for clean display
function renderMarkdown(content: string) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeContent: string[] = [];
  let listItems: React.ReactNode[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = () => {
    if (listItems.length > 0 && listType) {
      const ListTag = listType === 'ol' ? 'ol' : 'ul';
      elements.push(
        <ListTag key={elements.length} className={cn(
          "my-3 space-y-1.5 text-slate-200",
          listType === 'ol' ? "list-decimal" : "list-disc",
          "ml-5"
        )}>
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">{item}</li>
          ))}
        </ListTag>
      );
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((line) => {
    // Code block handling
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        flushList();
        inCodeBlock = true;
        codeContent = [];
      } else {
        elements.push(
          <pre key={elements.length} className="my-3 rounded-lg bg-slate-800/60 p-4 overflow-x-auto">
            <code className="text-sm text-cyan-300 font-mono">{codeContent.join('\n')}</code>
          </pre>
        );
        inCodeBlock = false;
      }
      return;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      return;
    }

    // Headers
    if (line.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={elements.length} className="text-lg font-semibold text-white mt-5 mb-2">
          {line.slice(4)}
        </h3>
      );
      return;
    }
    if (line.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={elements.length} className="text-xl font-semibold text-white mt-6 mb-3">
          {line.slice(3)}
        </h2>
      );
      return;
    }
    if (line.startsWith('# ')) {
      flushList();
      elements.push(
        <h1 key={elements.length} className="text-2xl font-bold text-white mt-6 mb-3">
          {line.slice(2)}
        </h1>
      );
      return;
    }

    // Unordered lists
    if (line.match(/^[\*\-]\s+/)) {
      if (listType !== 'ul') {
        flushList();
        listType = 'ul';
      }
      listItems.push(formatInlineMarkdown(line.replace(/^[\*\-]\s+/, '')));
      return;
    }

    // Ordered lists
    if (line.match(/^\d+\.\s+/)) {
      if (listType !== 'ol') {
        flushList();
        listType = 'ol';
      }
      listItems.push(formatInlineMarkdown(line.replace(/^\d+\.\s+/, '')));
      return;
    }

    // Empty line
    if (line.trim() === '') {
      flushList();
      return;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={elements.length} className="text-slate-200 leading-relaxed my-2">
        {formatInlineMarkdown(line)}
      </p>
    );
  });

  flushList();
  return elements;
}

// Format inline markdown (bold, italic, code)
function formatInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const codeMatch = remaining.match(/`([^`]+)`/);
    
    const matches = [
      boldMatch ? { type: 'bold', match: boldMatch, index: boldMatch.index! } : null,
      codeMatch ? { type: 'code', match: codeMatch, index: codeMatch.index! } : null,
    ].filter(Boolean).sort((a, b) => a!.index - b!.index);

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    const first = matches[0]!;
    
    if (first.index > 0) {
      parts.push(remaining.slice(0, first.index));
    }

    if (first.type === 'bold') {
      parts.push(<strong key={keyIndex++} className="font-semibold text-white">{first.match![1]}</strong>);
      remaining = remaining.slice(first.index + first.match![0].length);
    } else if (first.type === 'code') {
      parts.push(
        <code key={keyIndex++} className="px-1.5 py-0.5 rounded bg-slate-800/60 text-cyan-400 text-sm font-mono">
          {first.match![1]}
        </code>
      );
      remaining = remaining.slice(first.index + first.match![0].length);
    }
  }

  return parts.length === 1 ? parts[0] : parts;
}

export function ChatInterface({ 
  sessionId: externalSessionId, 
  onSessionChange,
  externalSessions = false 
}: ChatInterfaceProps = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [internalSessionId, setInternalSessionId] = useState<string | null>(null);
  
  // Use external session ID if provided, otherwise use internal
  const currentSessionId = externalSessions ? externalSessionId : internalSessionId;
  const setCurrentSessionId = externalSessions 
    ? (id: string | null) => onSessionChange?.(id) 
    : setInternalSessionId;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Database hooks
  const { sessions, createSession, refresh: refreshSessions } = useChatSessions('chat');
  const { messages: dbMessages, addMessage: saveMessageToDb, refresh: refreshMessages } = useMessages(currentSessionId ?? null);

  // Initialize session on mount (only if not using external sessions)
  useEffect(() => {
    if (!externalSessions && sessions && sessions.length > 0 && !internalSessionId) {
      const latestSession = sessions[0];
      setInternalSessionId(latestSession.id);
    }
  }, [sessions, externalSessions, internalSessionId]);

  // Load messages from database when session changes
  useEffect(() => {
    if (dbMessages && dbMessages.length > 0) {
      setMessages(dbMessages.map(m => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
        timestamp: new Date(m.createdAt),
      })));
    } else {
      // Clear messages when switching to empty session
      setMessages([]);
    }
  }, [dbMessages, currentSessionId]);

  // Create a new session for first message
  const ensureSession = useCallback(async (firstMessage?: string): Promise<string> => {
    if (currentSessionId) return currentSessionId;
    
    try {
      // Auto-generate title from first message
      const title = firstMessage 
        ? firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '')
        : 'New Chat';
      // createSession(mode, title)
      const newSession = await createSession('chat', title);
      setCurrentSessionId(newSession.id);
      onSessionChange?.(newSession.id);
      refreshSessions();
      return newSession.id;
    } catch (error) {
      console.error('Failed to create session:', error);
      throw error;
    }
  }, [currentSessionId, createSession, onSessionChange, refreshSessions, setCurrentSessionId]);

  // Smooth auto-scroll to bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  // Handle copy message
  const copyMessage = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Auto-resize textarea
  const resizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  };

  // Handle submit
  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();

    if (!input.trim() || isLoading) return;

    const userMessageContent = input.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessageContent,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      // Ensure we have a session for saving messages (pass first message for title)
      const isNewSession = !currentSessionId;
      const sessionId = await ensureSession(isNewSession ? userMessageContent : undefined);
      
      // Save user message to database (pass sessionId explicitly for new sessions)
      try {
        await saveMessageToDb('user', userMessage.content, sessionId);
      } catch (dbError) {
        console.warn('Failed to save user message to database:', dbError);
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No reader available');

      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                fullContent += parsed.text;
                setMessages(prev => prev.map(m =>
                  m.id === assistantId
                    ? { ...m, content: fullContent }
                    : m
                ));
              }
              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch (parseError) {
              if (parseError instanceof Error && parseError.message.includes('error')) {
                throw parseError;
              }
            }
          }
        }
      }

      if (!fullContent) {
        throw new Error('No response received from AI');
      }

      // Save assistant response to database (use the sessionId we got earlier)
      try {
        await saveMessageToDb('assistant', fullContent, sessionId);
        // Refresh sessions to update dashboard
        refreshSessions();
      } catch (dbError) {
        console.warn('Failed to save assistant message to database:', dbError);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: `Sorry, I encountered an error: ${errorMessage}. Please try again.` }
          : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle suggestion click - submit directly
  const handleSuggestionClick = async (suggestion: string) => {
    if (isLoading) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: suggestion,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      // Always create a new session for suggestions (they start fresh)
      const sessionId = await ensureSession(suggestion);
      
      try {
        await saveMessageToDb('user', suggestion, sessionId);
      } catch (dbError) {
        console.warn('Failed to save user message to database:', dbError);
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: suggestion,
          history: [],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No reader available');

      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                fullContent += parsed.text;
                setMessages(prev => prev.map(m =>
                  m.id === assistantId
                    ? { ...m, content: fullContent }
                    : m
                ));
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      if (fullContent) {
        try {
          await saveMessageToDb('assistant', fullContent, sessionId);
          refreshSessions();
        } catch (dbError) {
          console.warn('Failed to save assistant message to database:', dbError);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: `Sorry, I encountered an error: ${errorMessage}. Please try again.` }
          : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle keyboard shortcut
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const suggestions = [
    'Explain quantum computing',
    'Write a creative story',
    'Help me brainstorm ideas',
    'Summarize tech trends',
  ];

  return (
    <div className="relative flex flex-col h-full">
      {/* Messages area with smooth scrolling */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto scroll-smooth pb-40"
      >
        <div className="max-w-3xl mx-auto px-4 py-6">
          {messages.length === 0 ? (
            // Welcome Screen - Minimal
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <motion.div 
                className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-600/20 border border-white/10"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                <Sparkles className="h-8 w-8 text-cyan-400" />
              </motion.div>
              <motion.h2 
                className="mb-3 text-2xl font-light text-white/90"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                What can I help you with?
              </motion.h2>
              <motion.div 
                className="flex flex-wrap justify-center gap-2 mt-6 max-w-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {suggestions.map((suggestion, i) => (
                  <motion.button
                    key={suggestion}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full border border-white/5 hover:border-white/20 transition-all duration-300"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            // Messages List - Clean, no bubbles
            <div className="space-y-8">
              <AnimatePresence mode="popLayout">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    layout
                    className="group"
                  >
                    {message.role === 'user' ? (
                      // User message - Right aligned, subtle background
                      <div className="flex justify-end">
                        <div className="max-w-[85%]">
                          <span className="inline-block px-4 py-2.5 text-white/90 text-[15px] leading-relaxed bg-white/[0.06] rounded-2xl rounded-br-md">
                            {message.content}
                          </span>
                        </div>
                      </div>
                    ) : (
                      // Assistant message - Clean markdown rendering
                      <div className="relative">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/20 flex items-center justify-center mt-0.5">
                            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                          </div>
                          <div className="flex-1 min-w-0 -mt-0.5">
                            {message.content ? (
                              <div className="prose-invert text-[15px]">
                                {renderMarkdown(message.content)}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-slate-500 py-2">
                                <motion.div
                                  animate={{ opacity: [0.5, 1, 0.5] }}
                                  transition={{ duration: 1.5, repeat: Infinity }}
                                >
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                </motion.div>
                                <span className="text-sm">Thinking...</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Copy button - appears on hover */}
                        {message.content && (
                          <motion.button
                            initial={{ opacity: 0 }}
                            whileHover={{ scale: 1.05 }}
                            className="absolute right-0 top-0 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-slate-500 hover:text-white hover:bg-white/5"
                            onClick={() => copyMessage(message.content, message.id)}
                          >
                            {copiedId === message.id ? (
                              <Check className="h-4 w-4 text-green-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </motion.button>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Floating Input Bar - Fixed at bottom of container */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-20">
        {/* Gradient fade */}
        <div className="h-20 bg-gradient-to-t from-[#020617] via-[#020617]/80 to-transparent" />
        
        <div className="bg-[#020617] pb-6">
          <div className="max-w-3xl mx-auto px-4 pointer-events-auto">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={cn(
                "relative flex items-end gap-2 p-2 rounded-2xl",
                "bg-slate-900/90 backdrop-blur-xl",
                "border border-white/[0.08]",
                "shadow-2xl shadow-black/30",
                "transition-all duration-300",
                isFocused && "border-cyan-500/20 shadow-cyan-500/5"
              )}
            >
              {/* Subtle glow effect on focus */}
              <div className={cn(
                "absolute inset-0 rounded-2xl transition-opacity duration-300 pointer-events-none",
                "bg-gradient-to-r from-cyan-500/[0.03] via-transparent to-violet-500/[0.03]",
                isFocused ? "opacity-100" : "opacity-0"
              )} />
              
              <div className="relative flex-1">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    resizeTextarea();
                  }}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  placeholder="Ask Squib AI anything..."
                  rows={1}
                  className={cn(
                    "w-full bg-transparent text-white placeholder:text-slate-500",
                    "px-3 py-2.5 text-[15px] leading-relaxed",
                    "resize-none outline-none",
                    "min-h-[44px] max-h-[200px]"
                  )}
                />
              </div>
              
              <motion.button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!input.trim() || isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex-shrink-0 p-3 rounded-xl transition-all duration-200",
                  "flex items-center justify-center",
                  input.trim() && !isLoading
                    ? "bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-lg shadow-cyan-500/20"
                    : "bg-white/[0.05] text-slate-500"
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </motion.button>
            </motion.div>
            
            {/* Hint text */}
            <div className="flex justify-center mt-2">
              <span className="text-[11px] text-slate-600">
                ⏎ Send
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
