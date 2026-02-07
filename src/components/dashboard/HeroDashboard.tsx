'use client';

// Hero dashboard preview with real data from database
import { useRef, useMemo, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  MessageSquare,
  Presentation,
  FileText,
  Brain,
  Sparkles,
  TrendingUp,
  Zap,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { GlassCard, GradientText, Button } from '@/components/ui';
import { useStats, useChatSessions, useGenerations, useAIPodFiles } from '@/lib/db-hooks';
import { useAppStore } from '@/lib/store';

export function HeroDashboard() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Fetch real data from database
  const { stats: dbStats, loading: statsLoading } = useStats();
  const { sessions: dbSessions, loading: sessionsLoading } = useChatSessions();
  const { generations, loading: generationsLoading } = useGenerations();
  const { files: aiPodFiles, loading: filesLoading } = useAIPodFiles();
  
  // Get client-side state for AI Pod active status
  const { aiPodActive } = useAppStore();
  
  const isLoading = statsLoading || sessionsLoading || generationsLoading || filesLoading;

  // Calculate real statistics from database
  const stats = useMemo(() => {
    if (!dbStats) {
      return {
        totalChats: 0,
        totalMessages: 0,
        totalDocuments: 0,
        totalPresentations: 0,
        totalUploadedFiles: 0,
        totalAIQueries: 0,
      };
    }

    const totalChats = dbStats.chat?.total || dbSessions?.length || 0;
    const totalMessages = dbStats.chat?.messages || 0;
    const totalUploadedFiles = dbStats.files?.total || aiPodFiles?.length || 0;
    
    // Count documents and presentations from generations
    const docGen = dbStats.generations?.document || { total: 0 };
    const presGen = dbStats.generations?.presentation || { total: 0 };
    const totalDocuments = docGen.total || generations?.filter(g => g.type === 'document').length || 0;
    const totalPresentations = presGen.total || generations?.filter(g => g.type === 'presentation').length || 0;
    const totalAIQueries = totalMessages;

    return {
      totalChats,
      totalMessages,
      totalDocuments,
      totalPresentations,
      totalUploadedFiles,
      totalAIQueries,
    };
  }, [dbStats, dbSessions, generations, aiPodFiles]);

  // Get recent chat for preview from database sessions
  const recentChat = useMemo(() => {
    if (!dbSessions || dbSessions.length === 0) return null;
    
    // Get the most recent chat session with a preview
    const sortedSessions = [...dbSessions].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    
    // Use the preview from the most recent session
    const recentSession = sortedSessions[0];
    if (recentSession?.preview) {
      return {
        userMessage: recentSession.preview.substring(0, 60) + (recentSession.preview.length > 60 ? '...' : ''),
        assistantMessage: 'Chat available - click to view',
      };
    }
    
    return null;
  }, [dbSessions]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // 3D transform values based on scroll
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, -15]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.85, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7], [1, 1, 0]);

  const features = [
    { icon: MessageSquare, label: 'AI Chat', description: 'Intelligent conversations', color: 'from-cyan-500 to-blue-500', href: '/chat' },
    { icon: Presentation, label: 'Presentations', description: 'Generate slide outlines', color: 'from-violet-500 to-purple-500', href: '/presentations' },
    { icon: FileText, label: 'Documents', description: 'Create reports & notes', color: 'from-blue-500 to-cyan-500', href: '/documents' },
    { icon: Brain, label: 'AI Pod', description: 'Document Q&A system', color: 'from-purple-500 to-pink-500', href: '/ai-pod' },
  ];

  // Format numbers for display
  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div ref={containerRef} className="relative min-h-[150vh]">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/4 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-cyan-600/20 blur-[100px]" />
        <div className="absolute left-1/3 top-1/3 h-[400px] w-[400px] rounded-full bg-violet-600/20 blur-[100px]" />
      </div>

      {/* Hero content */}
      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-20">
        {/* Title section */}
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.4, 0.25, 1] }}
        >
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <span className="text-sm text-slate-300">Powered by Google Gemini</span>
          </motion.div>

          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white md:text-7xl">
            Welcome to{' '}
            <GradientText>Squib AI</GradientText>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-slate-400 md:text-xl">
            Your intelligent AI companion for conversations, presentations,
            documents, and document analysis. Experience the future of productivity.
          </p>

          {/* CTA Button */}
          <motion.div
            className="mt-8 flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              onClick={() => router.push('/chat')}
              glow
              size="lg"
              className="gap-2"
            >
              <MessageSquare className="h-5 w-5" />
              Start Chatting
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => router.push('/ai-pod')}
              variant="secondary"
              size="lg"
              className="gap-2"
            >
              <Brain className="h-5 w-5" />
              Try AI Pod
            </Button>
          </motion.div>
        </motion.div>

        {/* Feature cards - CLICKABLE */}
        <motion.div
          className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {features.map((feature, i) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              onClick={() => router.push(feature.href)}
              className="cursor-pointer"
            >
              <GlassCard
                className="text-center transition-all hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
                glowOnHover
                interactive
              >
                <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color}`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-1 font-semibold text-white">{feature.label}</h3>
                <p className="text-sm text-slate-400">{feature.description}</p>
                <div className="mt-3 text-xs text-cyan-400 opacity-0 transition-opacity group-hover:opacity-100">
                  Click to open →
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>

        {/* 3D Dashboard Preview Card - With REAL Data */}
        <motion.div
          className="w-full max-w-5xl"
          style={{
            rotateX,
            scale,
            y,
            opacity,
            transformPerspective: 1200,
            transformOrigin: 'center top',
          }}
        >
          <GlassCard className="overflow-hidden" padding="none">
            {/* Mock dashboard header */}
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/70" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/70" />
                <div className="h-3 w-3 rounded-full bg-green-500/70" />
              </div>
              <div className="flex-1 text-center text-sm text-slate-400">
                Squib AI Dashboard
              </div>
            </div>

            {/* Dashboard content with REAL data */}
            <div className="grid gap-4 p-6 md:grid-cols-3">
              {/* Stats cards - Real data from store */}
              {[
                { 
                  label: 'Total Chats', 
                  value: stats.totalChats.toString(), 
                  icon: MessageSquare, 
                  trend: stats.totalChats > 0 ? `${stats.totalMessages} msgs` : 'Start chatting'
                },
                { 
                  label: 'Documents', 
                  value: stats.totalDocuments.toString(), 
                  icon: FileText, 
                  trend: stats.totalPresentations > 0 ? `+${stats.totalPresentations} slides` : 'Create docs'
                },
                { 
                  label: 'AI Queries', 
                  value: formatNumber(stats.totalAIQueries), 
                  icon: Zap, 
                  trend: stats.totalAIQueries > 0 ? 'Active' : 'Ready'
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-white/10 bg-slate-900/50 p-4"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <stat.icon className="h-5 w-5 text-slate-400" />
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      {stats.totalChats > 0 || stats.totalDocuments > 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : null}
                      {stat.trend}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-slate-400">{stat.label}</div>
                </div>
              ))}

              {/* Chat preview - Real or placeholder */}
              <div className="rounded-lg border border-white/10 bg-slate-900/50 p-4 md:col-span-2">
                <div className="mb-3 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                  <span className="text-sm font-medium text-white">Recent Chat</span>
                  {stats.totalChats > 0 && (
                    <span className="ml-auto text-xs text-slate-500">
                      {stats.totalChats} conversation{stats.totalChats !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {recentChat ? (
                    <>
                      <div className="rounded-lg bg-white/5 p-2 text-sm text-slate-300">
                        {recentChat.userMessage}
                      </div>
                      <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/20 p-2 text-sm text-slate-300">
                        {recentChat.assistantMessage}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-lg bg-white/5 p-2 text-sm text-slate-400 italic">
                        No conversations yet...
                      </div>
                      <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/20 p-2 text-sm text-slate-400">
                        Start a chat to see your history here!
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* AI Pod status - Real data from database */}
              <div className={`rounded-lg border p-4 ${
                aiPodActive || stats.totalUploadedFiles > 0
                  ? 'border-cyan-500/30 bg-cyan-500/10'
                  : 'border-white/10 bg-slate-900/50'
              }`}>
                <div className="mb-2 flex items-center gap-2">
                  <Brain className={`h-5 w-5 ${aiPodActive || stats.totalUploadedFiles > 0 ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span className="text-sm font-medium text-white">AI Pod</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${
                    aiPodActive || stats.totalUploadedFiles > 0 ? 'animate-pulse bg-cyan-400' : 'bg-slate-600'
                  }`} />
                  <span className={`text-xs ${aiPodActive || stats.totalUploadedFiles > 0 ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {aiPodActive || stats.totalUploadedFiles > 0 ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {stats.totalUploadedFiles > 0 
                    ? `${stats.totalUploadedFiles} document${stats.totalUploadedFiles !== 1 ? 's' : ''} loaded`
                    : 'No documents loaded'
                  }
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <span className="text-sm">Scroll to explore</span>
            <div className="h-10 w-6 rounded-full border-2 border-slate-600 p-1">
              <motion.div
                className="h-2 w-2 rounded-full bg-slate-400"
                animate={{ y: [0, 16, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Second section after scroll */}
      <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-20">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="mb-4 text-4xl font-bold text-white">Ready to get started?</h2>
          <p className="mb-8 text-lg text-slate-400">Choose a feature to begin your AI-powered journey</p>

          <div className="flex flex-wrap justify-center gap-4">
            {features.map((feature) => (
              <Button
                key={feature.label}
                onClick={() => router.push(feature.href)}
                variant="secondary"
                className="gap-2"
              >
                <feature.icon className="h-4 w-4" />
                {feature.label}
              </Button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
