'use client';

// Settings page - Cyber-Minimalist Design
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Palette, 
  Type, 
  Sparkles, 
  Volume2, 
  Moon, 
  Sun,
  Monitor,
  Check
} from 'lucide-react';
import { MainLayout } from '@/components/layout';
import { GlassCard } from '@/components/ui';
import { slideUpVariants, staggerContainerVariants, staggerItemVariants } from '@/lib/motion-variants';

type Theme = 'dark' | 'light' | 'system';
type FontSize = 'small' | 'medium' | 'large';

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [animations, setAnimations] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  
  const themeOptions = [
    { id: 'dark' as Theme, label: 'Dark', icon: Moon },
    { id: 'light' as Theme, label: 'Light', icon: Sun },
    { id: 'system' as Theme, label: 'System', icon: Monitor },
  ];
  
  const fontSizeOptions = [
    { id: 'small' as FontSize, label: 'Small', size: 'text-sm' },
    { id: 'medium' as FontSize, label: 'Medium', size: 'text-base' },
    { id: 'large' as FontSize, label: 'Large', size: 'text-lg' },
  ];
  
  return (
    <MainLayout title="Settings">
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Header */}
        <motion.div
          variants={slideUpVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-neutral-700 to-neutral-800">
            <Settings className="h-7 w-7 text-white" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-white">Settings</h1>
          <p className="text-neutral-400">
            Customize your Squib AI experience
          </p>
        </motion.div>
        
        {/* Settings sections */}
        <motion.div
          className="space-y-4"
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Appearance */}
          <motion.div variants={staggerItemVariants}>
            <GlassCard>
              <div className="mb-4 flex items-center gap-3">
                <Palette className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-semibold text-white">Appearance</h2>
              </div>
              
              {/* Theme selector */}
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-neutral-300">
                  Theme
                </label>
                <div className="flex gap-2">
                  {themeOptions.map((option) => (
                    <motion.button
                      key={option.id}
                      onClick={() => setTheme(option.id)}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border p-3 transition-all ${
                        theme === option.id
                          ? 'border-cyan-500 bg-cyan-500/10 text-white'
                          : 'border-white/[0.08] text-neutral-400 hover:border-white/[0.15] hover:bg-white/[0.04]'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <option.icon className="h-4 w-4" />
                      {option.label}
                      {theme === option.id && (
                        <Check className="h-4 w-4 text-cyan-400" />
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
              
              {/* Font size */}
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-300">
                  <Type className="mr-2 inline h-4 w-4" />
                  Font Size
                </label>
                <div className="flex gap-2">
                  {fontSizeOptions.map((option) => (
                    <motion.button
                      key={option.id}
                      onClick={() => setFontSize(option.id)}
                      className={`flex-1 rounded-lg border p-3 text-center transition-all ${option.size} ${
                        fontSize === option.id
                          ? 'border-cyan-500 bg-cyan-500/10 text-white'
                          : 'border-white/[0.08] text-neutral-400 hover:border-white/[0.15] hover:bg-white/[0.04]'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {option.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            </GlassCard>
          </motion.div>
          
          {/* Behavior */}
          <motion.div variants={staggerItemVariants}>
            <GlassCard>
              <div className="mb-4 flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-violet-400" />
                <h2 className="text-lg font-semibold text-white">Behavior</h2>
              </div>
              
              {/* Animations toggle */}
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-white">Animations</div>
                  <div className="text-sm text-neutral-400">
                    Enable smooth UI animations
                  </div>
                </div>
                <motion.button
                  onClick={() => setAnimations(!animations)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    animations ? 'bg-cyan-500' : 'bg-neutral-700'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute top-1 h-5 w-5 rounded-full bg-white shadow-lg"
                    animate={{ left: animations ? '26px' : '4px' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </motion.button>
              </div>
              
              {/* Sound effects toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 font-medium text-white">
                    <Volume2 className="h-4 w-4" />
                    Sound Effects
                  </div>
                  <div className="text-sm text-neutral-400">
                    Play sounds for notifications
                  </div>
                </div>
                <motion.button
                  onClick={() => setSoundEffects(!soundEffects)}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    soundEffects ? 'bg-cyan-500' : 'bg-neutral-700'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className="absolute top-1 h-5 w-5 rounded-full bg-white shadow-lg"
                    animate={{ left: soundEffects ? '26px' : '4px' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </motion.button>
              </div>
            </GlassCard>
          </motion.div>
          
          {/* API Configuration */}
          <motion.div variants={staggerItemVariants}>
            <GlassCard>
              <div className="mb-4 flex items-center gap-3">
                <Settings className="h-5 w-5 text-blue-400" />
                <h2 className="text-lg font-semibold text-white">API Configuration</h2>
              </div>
              
              <div className="rounded-lg bg-white/[0.02] border border-white/[0.06] p-4">
                <div className="mb-2 text-sm font-medium text-neutral-300">
                  Google Gemini API
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm text-emerald-400">Connected</span>
                </div>
                <p className="mt-2 text-xs text-neutral-500">
                  API key is configured via environment variables
                </p>
              </div>
            </GlassCard>
          </motion.div>
          
          {/* About */}
          <motion.div variants={staggerItemVariants}>
            <GlassCard className="text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/20">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-1 text-lg font-semibold text-white">Squib AI</h3>
              <p className="mb-2 text-sm text-neutral-400">Version 1.0.0</p>
              <p className="text-xs text-neutral-500">
                Powered by Google Gemini AI
              </p>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
