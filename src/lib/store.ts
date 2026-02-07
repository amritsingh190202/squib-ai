// Zustand store for global state management

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  AppState, 
  NavItemId, 
  UploadedFile, 
  ChatSession, 
  Message,
  GeneratedDocument,
  Presentation 
} from './types';
import { generateId } from './utils';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Sidebar state
      sidebarExpanded: true,
      toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
      
      // Active section
      activeSection: 'chat' as NavItemId,
      setActiveSection: (section: NavItemId) => set({ activeSection: section }),
      
      // AI Pod state
      aiPodActive: false,
      setAIPodActive: (active: boolean) => set({ aiPodActive: active }),
      uploadedFiles: [],
      addUploadedFile: (file: UploadedFile) => 
        set((state) => ({ uploadedFiles: [...state.uploadedFiles, file] })),
      removeUploadedFile: (fileId: string) => 
        set((state) => ({ 
          uploadedFiles: state.uploadedFiles.filter(f => f.id !== fileId) 
        })),
      clearUploadedFiles: () => set({ uploadedFiles: [], aiPodActive: false }),
      
      // Chat state
      chatSessions: [],
      currentChatId: null,
      addChatSession: (session: ChatSession) => 
        set((state) => ({ 
          chatSessions: [session, ...state.chatSessions],
          currentChatId: session.id 
        })),
      setCurrentChat: (id: string) => set({ currentChatId: id }),
      addMessage: (chatId: string, message: Message) => 
        set((state) => ({
          chatSessions: state.chatSessions.map(session => 
            session.id === chatId 
              ? { 
                  ...session, 
                  messages: [...session.messages, message],
                  updatedAt: new Date()
                }
              : session
          )
        })),
      updateMessage: (chatId: string, messageId: string, content: string) =>
        set((state) => ({
          chatSessions: state.chatSessions.map(session =>
            session.id === chatId
              ? {
                  ...session,
                  messages: session.messages.map(msg =>
                    msg.id === messageId
                      ? { ...msg, content, isStreaming: false }
                      : msg
                  )
                }
              : session
          )
        })),
      
      // Documents state
      documents: [],
      addDocument: (doc: GeneratedDocument) => 
        set((state) => ({ documents: [doc, ...state.documents] })),
      
      // Presentations state
      presentations: [],
      addPresentation: (pres: Presentation) => 
        set((state) => ({ presentations: [pres, ...state.presentations] })),
    }),
    {
      name: 'squib-ai-storage',
      partialize: (state) => ({
        chatSessions: state.chatSessions,
        documents: state.documents,
        presentations: state.presentations,
        sidebarExpanded: state.sidebarExpanded,
      }),
    }
  )
);

// Helper to create a new chat session
export function createNewChatSession(): ChatSession {
  return {
    id: generateId(),
    title: 'New Chat',
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
