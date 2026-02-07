'use client';

/**
 * CyberDashboard - Bento Grid Landing Page
 * Implements asymmetric card catalog with glassmorphism 2.0
 */

import { useRef, useMemo } from 'react';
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
  Clock,
  Activity,
  BarChart3,
  Cpu,
  FileUp,
  Terminal,
} from 'lucide-react';
import { 
  BentoGrid, 
  BentoCard, 
  BentoCardHeader, 
  BentoCardContent,
  MetricCard,
  StatusIndicator,
  ActivityLogCard,
} from '@/components/ui/BentoGrid';
import { TerminalCard } from '@/components/ui/TerminalCard';
import { useStats, useChatSessions, useGenerations } from '@/lib/db-hooks';
import { cn } from '@/lib/utils';

// ============================================
// HERO SECTION
// ============================================

function HeroSection() {
  return (
    <motion.div
      className="mb-8 w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Badge */}
      <div className="flex justify-center w-full mb-6">
        <motion.div
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-4 py-2',
            'dark:bg-white/[0.03] dark:border-white/[0.08] bg-slate-100 border-slate-200',
            'border backdrop-blur-xl'
          )}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Sparkles className="h-4 w-4 text-cyan-500" />
          <span className="text-sm dark:text-neutral-400 text-slate-600">AI Automation Platform</span>
        </motion.div>
      </div>

      {/* Title */}
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 text-center">
        <span className="dark:text-neutral-100 text-slate-400">Welcome to </span>
        <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x">
          Squib AI
        </span>
      </h1>

      {/* Subtitle */}
      <p className="max-w-2xl mx-auto text-lg dark:text-neutral-500 text-slate-500 text-center">
        Your intelligent companion for conversations, content generation, 
        and document analysis. Experience the future of AI automation.
      </p>
    </motion.div>
  );
}

// ============================================
// QUICK ACTION CARD
// ============================================

interface QuickActionProps {
  icon: React.ElementType;
  title: string;
  description: string;
  href: string;
  color: 'cyan' | 'violet' | 'emerald' | 'amber';
}

function QuickActionCard({ icon: Icon, title, description, href, color }: QuickActionProps) {
  const router = useRouter();
  
  const colorClasses = {
    cyan: 'from-cyan-500/20 to-cyan-500/5 text-cyan-400 group-hover:shadow-cyan-500/20',
    violet: 'from-violet-500/20 to-violet-500/5 text-violet-400 group-hover:shadow-violet-500/20',
    emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 group-hover:shadow-emerald-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 text-amber-400 group-hover:shadow-amber-500/20',
  };

  return (
    <BentoCard 
      interactive 
      glowOnHover 
      onClick={() => router.push(href)}
      className="group"
    >
      <BentoCardContent className="flex flex-col h-full">
        {/* Icon */}
        <div className={cn(
          'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4',
          'transition-shadow duration-300 group-hover:shadow-lg',
          colorClasses[color]
        )}>
          <Icon className="h-6 w-6" />
        </div>

        {/* Content */}
        <h3 className="text-base font-semibold text-neutral-100 mb-1">{title}</h3>
        <p className="text-sm text-neutral-500 flex-1">{description}</p>

        {/* Arrow */}
        <div className="flex items-center gap-2 mt-4 text-sm text-neutral-500 group-hover:text-neutral-300 transition-colors">
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </BentoCardContent>
    </BentoCard>
  );
}

// ============================================
// ACTIVITY LOG DATA
// ============================================

const mockActivityLogs = [
  { timestamp: '12:45 PM', message: 'Chat session started', type: 'info' as const },
  { timestamp: '12:43 PM', message: 'Document generated successfully', type: 'success' as const },
  { timestamp: '12:40 PM', message: 'New file uploaded to AI Pod', type: 'info' as const },
  { timestamp: '12:35 PM', message: 'Presentation created (8 slides)', type: 'success' as const },
  { timestamp: '12:30 PM', message: 'Rate limit warning', type: 'warning' as const },
  { timestamp: '12:25 PM', message: 'API connection restored', type: 'success' as const },
  { timestamp: '12:20 PM', message: 'Query processed in 1.2s', type: 'info' as const },
];

// ============================================
// MAIN DASHBOARD
// ============================================

export function CyberDashboard() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Fetch real stats
  const { stats, loading: statsLoading } = useStats();
  const { sessions } = useChatSessions();
  const { generations } = useGenerations();

  // Calculate stats
  const dashboardStats = useMemo(() => ({
    totalChats: stats?.chat?.total || sessions?.length || 0,
    totalMessages: stats?.chat?.messages || 0,
    totalGenerations: generations?.length || 0,
    avgLatency: '1.2s',
    tokensUsed: '125.4K',
    filesProcessed: stats?.files?.total || 0,
  }), [stats, sessions, generations]);

  // Handle terminal submit (demo)
  const handleTerminalSubmit = async (command: string): Promise<string> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (command.toLowerCase().includes('help')) {
      return 'Available commands: chat, generate, upload, stats, clear';
    }
    if (command.toLowerCase().includes('stats')) {
      return `Sessions: ${dashboardStats.totalChats} | Messages: ${dashboardStats.totalMessages} | Tokens: ${dashboardStats.tokensUsed}`;
    }
    
    return `Processing: "${command}"... Response generated successfully.`;
  };

  return (
    <div ref={containerRef} className="min-h-screen p-6 lg:p-8">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto">
        {/* Hero */}
        <HeroSection />

        {/* Bento Grid */}
        <BentoGrid columns={4} gap="md">
          {/* Hero Terminal Card - 2x2 */}
          <BentoCard span="hero" className="bg-transparent border-0 p-0">
            <TerminalCard 
              onSubmit={handleTerminalSubmit}
              title="Squib AI Terminal"
              placeholder="Ask anything or type 'help' for commands..."
              initialLines={[
                { id: '1', type: 'system', content: 'Welcome to Squib AI v1.0.0' },
                { id: '2', type: 'system', content: 'Type "help" for available commands' },
              ]}
            />
          </BentoCard>

          {/* Metric Cards */}
          <MetricCard
            label="Total Sessions"
            value={dashboardStats.totalChats}
            trend="up"
            trendValue="+12% this week"
            icon={<MessageSquare className="h-5 w-5" />}
          />

          <MetricCard
            label="Avg Latency"
            value={dashboardStats.avgLatency}
            trend="down"
            trendValue="-0.3s improved"
            icon={<Clock className="h-5 w-5" />}
          />

          <MetricCard
            label="Tokens Used"
            value={dashboardStats.tokensUsed}
            suffix="tokens"
            trend="neutral"
            trendValue="Normal usage"
            icon={<Cpu className="h-5 w-5" />}
          />

          <MetricCard
            label="Files Processed"
            value={dashboardStats.filesProcessed}
            trend="up"
            trendValue="+5 today"
            icon={<FileUp className="h-5 w-5" />}
          />

          {/* Activity Log - Tall Card */}
          <ActivityLogCard 
            logs={mockActivityLogs}
            maxHeight="280px"
          />

          {/* Quick Actions */}
          <QuickActionCard
            icon={MessageSquare}
            title="AI Chat"
            description="Start intelligent conversations"
            href="/chat"
            color="cyan"
          />

          <QuickActionCard
            icon={Presentation}
            title="Presentations"
            description="Generate slide decks"
            href="/presentations"
            color="violet"
          />

          <QuickActionCard
            icon={FileText}
            title="Documents"
            description="Create reports & notes"
            href="/documents"
            color="emerald"
          />

          <QuickActionCard
            icon={Brain}
            title="AI Pod"
            description="Document Q&A system"
            href="/ai-pod"
            color="amber"
          />

          {/* System Status - Wide Card */}
          <BentoCard span="wide">
            <BentoCardHeader 
              title="System Status" 
              icon={<Activity className="h-4 w-4" />}
            />
            <BentoCardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <StatusIndicator status="online" label="Gemini API" />
                </div>
                <div className="flex items-center gap-3">
                  <StatusIndicator status="online" label="Database" />
                </div>
                <div className="flex items-center gap-3">
                  <StatusIndicator status="online" label="File Parser" />
                </div>
              </div>
              
              {/* Mini Performance Chart Placeholder */}
              <div className="mt-4 h-20 rounded-lg bg-black/20 border border-white/[0.04] flex items-center justify-center">
                <div className="flex items-end gap-1 h-12">
                  {[40, 65, 45, 80, 55, 70, 60, 75, 50, 85, 65, 70].map((height, i) => (
                    <motion.div
                      key={i}
                      className="w-2 bg-gradient-to-t from-cyan-500/50 to-cyan-400/80 rounded-t"
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ delay: i * 0.05, duration: 0.5 }}
                    />
                  ))}
                </div>
              </div>
            </BentoCardContent>
          </BentoCard>

          {/* Token Usage Card */}
          <BentoCard>
            <BentoCardHeader 
              title="Token Usage"
              icon={<BarChart3 className="h-4 w-4" />}
            />
            <BentoCardContent>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-500">Input Tokens</span>
                    <span className="text-neutral-300">45.2K</span>
                  </div>
                  <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '45%' }}
                      transition={{ duration: 1, delay: 0.2 }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-500">Output Tokens</span>
                    <span className="text-neutral-300">80.2K</span>
                  </div>
                  <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-violet-500 to-violet-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: '80%' }}
                      transition={{ duration: 1, delay: 0.4 }}
                    />
                  </div>
                </div>
              </div>
            </BentoCardContent>
          </BentoCard>
        </BentoGrid>

        {/* CTA Section */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <motion.button
            onClick={() => router.push('/chat')}
            className={cn(
              'inline-flex items-center gap-3 px-8 py-4 rounded-xl',
              'bg-gradient-to-r from-cyan-500 to-violet-500',
              'text-white font-semibold text-lg',
              'shadow-lg shadow-cyan-500/25',
              'hover:shadow-xl hover:shadow-cyan-500/30',
              'transition-all duration-300'
            )}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Zap className="h-5 w-5" />
            Start Creating
            <ArrowRight className="h-5 w-5" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
