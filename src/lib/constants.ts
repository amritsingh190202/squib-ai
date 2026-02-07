// Application constants and configuration

export const APP_CONFIG = {
  name: 'Squib AI',
  description: 'Premium AI-powered assistant with cinematic experience',
  version: '1.0.0',
} as const;

// Color palette
export const COLORS = {
  background: '#020617',
  cardBg: 'bg-slate-900/40',
  border: 'border-white/10',
  accent: {
    cyan: '#06b6d4',
    violet: '#8b5cf6',
    blue: '#3b82f6',
  },
  text: {
    primary: '#ffffff',
    secondary: '#94a3b8',
    muted: '#64748b',
  },
} as const;

// Animation configuration
export const MOTION_CONFIG = {
  spring: {
    stiffness: 400,
    damping: 30,
  },
  magnetic: {
    stiffness: 400,
    damping: 30,
    mass: 0.5,
  },
  transition: {
    default: { duration: 0.3, ease: 'easeOut' },
    slow: { duration: 0.6, ease: 'easeInOut' },
    fast: { duration: 0.15, ease: 'easeOut' },
  },
} as const;

// Navigation items
export const NAV_ITEMS = [
  { id: 'chat', label: 'Chat', icon: 'MessageSquare', href: '/chat' },
  { id: 'presentations', label: 'Presentations', icon: 'Presentation', href: '/presentations' },
  { id: 'documents', label: 'Documents', icon: 'FileText', href: '/documents' },
  { id: 'ai-pod', label: 'AI Pod', icon: 'Brain', href: '/ai-pod' },
  { id: 'settings', label: 'Settings', icon: 'Settings', href: '/settings' },
] as const;

// AI Pod configuration
export const AI_POD_CONFIG = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  supportedFormats: ['.pdf', '.docx', '.doc', '.xls', '.xlsx', '.txt'],
  chunkSize: 1000,
  chunkOverlap: 200,
} as const;

// Gemini model configuration - Using gemini-2.5-flash (free tier)
export const GEMINI_CONFIG = {
  model: 'gemini-2.5-flash',
  maxOutputTokens: 8192,
  temperature: 0.7,
} as const;
