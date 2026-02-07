// TypeScript type definitions

// ============================================
// Database Model Types (matching Prisma schema)
// ============================================

export interface DbUser {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  settings?: DbUserSettings | null;
}

export interface DbUserSettings {
  id: string;
  userId: string;
  theme: 'dark' | 'light' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  animationsEnabled: boolean;
  soundEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DbChatSession {
  id: string;
  userId: string;
  mode: ChatMode;
  title: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  messages?: DbMessage[];
}

export interface DbMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata: string | null;
  createdAt: Date;
}

export interface DbAIPodFile {
  id: string;
  userId: string;
  filename: string;
  fileType: string;
  fileSize: number;
  mimeType: string | null;
  status: 'processing' | 'ready' | 'error';
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
  chunks?: DbAIPodChunk[];
}

export interface DbAIPodChunk {
  id: string;
  fileId: string;
  content: string;
  chunkIndex: number;
  embedding: string | null;
  tokenCount: number | null;
  createdAt: Date;
}

export interface DbGeneration {
  id: string;
  userId: string;
  type: GenerationType;
  title: string | null;
  inputPrompt: string;
  output: string;
  metadata: string | null;
  status: 'pending' | 'completed' | 'error';
  createdAt: Date;
  updatedAt: Date;
}

// Chat mode enum
export type ChatMode = 'chat' | 'presentation' | 'document' | 'aipod';

// Generation type enum
export type GenerationType = 'ppt' | 'doc' | 'summary' | 'notes' | 'report' | 'outline';

// ============================================
// Frontend/UI Types (for component state)
// ============================================

// Chat types
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

// AI Pod types
export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  content: string;
  chunks: string[];
  uploadedAt: Date;
}

export interface AIpodSession {
  id: string;
  files: UploadedFile[];
  messages: Message[];
  isActive: boolean;
  createdAt: Date;
}

// Document generator types
export interface DocumentRequest {
  type: 'report' | 'notes' | 'summary' | 'outline';
  topic: string;
  style?: string;
  length?: 'short' | 'medium' | 'long';
}

export interface GeneratedDocument {
  id: string;
  title: string;
  content: string;
  type: DocumentRequest['type'];
  createdAt: Date;
}

// Presentation types
export interface Slide {
  id: string;
  title: string;
  content: string[];
  notes?: string;
  layout: 'title' | 'content' | 'two-column' | 'image';
}

export interface Presentation {
  id: string;
  title: string;
  slides: Slide[];
  theme?: string;
  createdAt: Date;
}

export interface PresentationRequest {
  topic: string;
  slideCount?: number;
  style?: string;
  includeNotes?: boolean;
}

// Navigation types
export type NavItemId = 'chat' | 'presentations' | 'documents' | 'ai-pod' | 'settings';

export interface NavItem {
  id: NavItemId;
  label: string;
  icon: string;
  href: string;
}

// UI State types
export interface SidebarState {
  isExpanded: boolean;
  activeItem: NavItemId;
}

// Animation types
export interface MousePosition {
  x: number;
  y: number;
}

// API Response types
export interface StreamingResponse {
  text: string;
  isComplete: boolean;
  error?: string;
}

// Settings types
export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  animations: boolean;
  soundEffects: boolean;
}

// Store types
export interface AppState {
  // Sidebar
  sidebarExpanded: boolean;
  toggleSidebar: () => void;
  
  // Active section
  activeSection: NavItemId;
  setActiveSection: (section: NavItemId) => void;
  
  // AI Pod
  aiPodActive: boolean;
  setAIPodActive: (active: boolean) => void;
  uploadedFiles: UploadedFile[];
  addUploadedFile: (file: UploadedFile) => void;
  removeUploadedFile: (fileId: string) => void;
  clearUploadedFiles: () => void;
  
  // Chat
  chatSessions: ChatSession[];
  currentChatId: string | null;
  addChatSession: (session: ChatSession) => void;
  setCurrentChat: (id: string) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateMessage: (chatId: string, messageId: string, content: string) => void;
  
  // Documents
  documents: GeneratedDocument[];
  addDocument: (doc: GeneratedDocument) => void;
  
  // Presentations
  presentations: Presentation[];
  addPresentation: (pres: Presentation) => void;
}
