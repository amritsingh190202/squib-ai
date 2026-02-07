'use client';

// AI Pod chat interface for document Q&A
import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Brain, User, Copy, Check, FileText } from 'lucide-react';
import { GlassCard, Button, Textarea } from '@/components/ui';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { messageVariants, glowPulseVariants } from '@/lib/motion-variants';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIPodChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const { uploadedFiles, aiPodActive } = useAppStore();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Get all chunks from uploaded files
  const getAllChunks = () => {
    return uploadedFiles.flatMap(file => file.chunks);
  };
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Handle copy message
  const copyMessage = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };
  
  // Handle submit
  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    
    if (!input.trim() || isLoading || !aiPodActive) return;
    
    const chunks = getAllChunks();
    if (chunks.length === 0) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    // Create placeholder for assistant message
    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);
    
    try {
      const response = await fetch('/api/ai-pod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userMessage.content,
          documentChunks: chunks,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      
      if (!response.ok) throw new Error('Failed to get response');
      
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
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error) {
      console.error('AI Pod error:', error);
      setMessages(prev => prev.map(m => 
        m.id === assistantId 
          ? { ...m, content: 'Sorry, I encountered an error. Please try again.' }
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
  
  if (!aiPodActive) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <motion.div
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-600/20 border border-white/10"
          variants={glowPulseVariants}
          initial="idle"
          animate="idle"
        >
          <Brain className="h-8 w-8 text-slate-400" />
        </motion.div>
        <h3 className="mb-2 text-xl font-semibold text-white">
          No Documents Loaded
        </h3>
        <p className="max-w-sm text-slate-400">
          Upload PDF, DOCX, or XLSX files to start asking questions about your documents.
        </p>
      </div>
    );
  }
  
  return (
    <div className="flex h-full flex-col">
      {/* Active indicator */}
      <motion.div
        className="flex items-center gap-3 border-b border-white/10 p-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600"
          variants={glowPulseVariants}
          animate="active"
        >
          <Brain className="h-5 w-5 text-white" />
        </motion.div>
        <div>
          <h3 className="font-semibold text-white">AI Pod Active</h3>
          <p className="text-sm text-slate-400">
            {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''} loaded • 
            Ask questions about your documents
          </p>
        </div>
      </motion.div>
      
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <motion.div
            className="flex h-full flex-col items-center justify-center text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <FileText className="mb-4 h-12 w-12 text-slate-500" />
            <h3 className="mb-2 text-lg font-semibold text-white">
              Ready to Answer
            </h3>
            <p className="mb-6 max-w-sm text-slate-400">
              Ask any question about your uploaded documents. I&apos;ll find the relevant information and provide accurate answers.
            </p>
            <div className="grid gap-2 max-w-md">
              {[
                'What are the key points in these documents?',
                'Summarize the main findings',
                'Find specific information about...',
              ].map((suggestion, i) => (
                <motion.button
                  key={suggestion}
                  className="rounded-lg border border-white/10 bg-slate-900/40 px-4 py-2 text-left text-sm text-slate-300 hover:bg-white/5"
                  onClick={() => setInput(suggestion)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  whileHover={{ scale: 1.02 }}
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  variants={messageVariants}
                  initial="hidden"
                  animate="visible"
                  layout
                  className={cn(
                    'flex gap-3',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'assistant' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600">
                      <Brain className="h-4 w-4 text-white" />
                    </div>
                  )}
                  
                  <div className={cn(
                    'group relative max-w-[80%]',
                    message.role === 'user' ? 'order-1' : ''
                  )}>
                    <GlassCard
                      className={cn(
                        message.role === 'user' 
                          ? 'bg-cyan-600/20 border-cyan-500/30' 
                          : ''
                      )}
                      padding="sm"
                    >
                      <div className="prose prose-invert prose-sm max-w-none">
                        {message.content || (
                          <div className="flex items-center gap-2 text-slate-400">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Searching documents...</span>
                          </div>
                        )}
                      </div>
                    </GlassCard>
                    
                    {/* Copy button */}
                    {message.content && message.role === 'assistant' && (
                      <motion.button
                        className="absolute -right-2 -top-2 rounded-lg bg-slate-800 p-1.5 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => copyMessage(message.content, message.id)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {copiedId === message.id ? (
                          <Check className="h-3 w-3 text-green-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-400" />
                        )}
                      </motion.button>
                    )}
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input area */}
      <div className="border-t border-white/10 p-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your documents..."
              className="min-h-[52px] max-h-[200px] resize-none pr-12"
              rows={1}
            />
          </div>
          <Button
            type="submit"
            disabled={!input.trim() || isLoading}
            glow
            className="h-[52px] px-6"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
