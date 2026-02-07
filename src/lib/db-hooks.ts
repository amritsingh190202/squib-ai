// Database hooks for client-side data fetching
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { 
  DbChatSession, 
  DbMessage, 
  DbAIPodFile, 
  DbGeneration,
  DbUserSettings,
  DbUser 
} from './types';

// API fetch helper
async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

// ============================================
// User Hook
// ============================================
export function useUser() {
  const [user, setUser] = useState<DbUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<{ user: DbUser }>('/api/db/user')
      .then(data => setUser(data.user))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateUser = useCallback(async (updates: Partial<DbUser>) => {
    const data = await fetchApi<{ user: DbUser }>('/api/db/user', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    return data.user;
  }, []);

  return { user, loading, error, updateUser };
}

// ============================================
// Settings Hook
// ============================================
export function useSettings() {
  const [settings, setSettings] = useState<DbUserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<{ settings: DbUserSettings }>('/api/db/user/settings')
      .then(data => setSettings(data.settings))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateSettings = useCallback(async (updates: Partial<DbUserSettings>) => {
    const data = await fetchApi<{ settings: DbUserSettings }>('/api/db/user/settings', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setSettings(data.settings);
    return data.settings;
  }, []);

  return { settings, loading, error, updateSettings };
}

// ============================================
// Chat Sessions Hook
// ============================================
export function useChatSessions(mode?: string) {
  const [sessions, setSessions] = useState<DbChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const url = mode ? `/api/db/sessions?mode=${mode}` : '/api/db/sessions';
      const data = await fetchApi<{ sessions: DbChatSession[] }>(url);
      setSessions(data.sessions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sessions');
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const createSession = useCallback(async (sessionMode?: string, title?: string) => {
    const data = await fetchApi<{ session: DbChatSession }>('/api/db/sessions', {
      method: 'POST',
      body: JSON.stringify({ mode: sessionMode || mode || 'chat', title }),
    });
    setSessions(prev => [data.session, ...prev]);
    return data.session;
  }, [mode]);

  const deleteSession = useCallback(async (id: string) => {
    await fetchApi(`/api/db/sessions/${id}`, { method: 'DELETE' });
    setSessions(prev => prev.filter(s => s.id !== id));
  }, []);

  return { sessions, loading, error, createSession, deleteSession, refresh: fetchSessions };
}

// ============================================
// Messages Hook
// ============================================
export function useMessages(sessionId: string | null) {
  const [messages, setMessages] = useState<DbMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const data = await fetchApi<{ messages: DbMessage[] }>(`/api/db/sessions/${sessionId}/messages`);
      setMessages(data.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) {
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [sessionId, fetchMessages]);

  const addMessage = useCallback(async (role: 'user' | 'assistant' | 'system', content: string, overrideSessionId?: string) => {
    const targetSessionId = overrideSessionId || sessionId;
    if (!targetSessionId) throw new Error('No session selected');
    const data = await fetchApi<{ message: DbMessage }>(`/api/db/sessions/${targetSessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ role, content }),
    });
    setMessages(prev => [...prev, data.message]);
    return data.message;
  }, [sessionId]);

  return { messages, loading, error, addMessage, refresh: fetchMessages, setMessages };
}

// ============================================
// AI Pod Files Hook
// ============================================
export function useAIPodFiles() {
  const [files, setFiles] = useState<DbAIPodFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchApi<{ files: DbAIPodFile[] }>('/api/db/files');
      setFiles(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const uploadFile = useCallback(async (
    filename: string, 
    fileType: string, 
    content: string, 
    fileSize?: number, 
    mimeType?: string
  ) => {
    const data = await fetchApi<{ file: DbAIPodFile }>('/api/db/files', {
      method: 'POST',
      body: JSON.stringify({ filename, fileType, content, fileSize, mimeType }),
    });
    setFiles(prev => [data.file, ...prev]);
    return data.file;
  }, []);

  const deleteFile = useCallback(async (id: string) => {
    await fetchApi(`/api/db/files/${id}`, { method: 'DELETE' });
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const deleteAllFiles = useCallback(async () => {
    await fetchApi('/api/db/files', { method: 'DELETE' });
    setFiles([]);
  }, []);

  const getChunks = useCallback(async (fileIds?: string[]) => {
    const url = fileIds?.length 
      ? `/api/db/files/chunks?fileIds=${fileIds.join(',')}` 
      : '/api/db/files/chunks';
    const data = await fetchApi<{ chunks: string[]; count: number }>(url);
    return data.chunks;
  }, []);

  return { files, loading, error, uploadFile, deleteFile, deleteAllFiles, getChunks, refresh: fetchFiles };
}

// ============================================
// Generations Hook
// ============================================
export function useGenerations(type?: string) {
  const [generations, setGenerations] = useState<DbGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGenerations = useCallback(async () => {
    setLoading(true);
    try {
      const url = type ? `/api/db/generations?type=${type}` : '/api/db/generations';
      const data = await fetchApi<{ generations: DbGeneration[] }>(url);
      setGenerations(data.generations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch generations');
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetchGenerations();
  }, [fetchGenerations]);

  const createGeneration = useCallback(async (
    genType: string, 
    inputPrompt: string, 
    output: string, 
    title?: string
  ) => {
    const data = await fetchApi<{ generation: DbGeneration }>('/api/db/generations', {
      method: 'POST',
      body: JSON.stringify({ type: genType, inputPrompt, output, title }),
    });
    setGenerations(prev => [data.generation, ...prev]);
    return data.generation;
  }, []);

  const deleteGeneration = useCallback(async (id: string) => {
    await fetchApi(`/api/db/generations/${id}`, { method: 'DELETE' });
    setGenerations(prev => prev.filter(g => g.id !== id));
  }, []);

  return { generations, loading, error, createGeneration, deleteGeneration, refresh: fetchGenerations };
}

// ============================================
// Stats Hook
// ============================================
interface Stats {
  user: { id: string; name: string | null; email: string; createdAt: string };
  chat: Record<string, number>;
  files: { byStatus: Record<string, { count: number; totalSize: number }>; total: number; totalSize: number; totalChunks: number };
  generations: Record<string, { total: number; completed: number; pending: number; error: number }>;
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchApi<{ stats: Stats }>('/api/db/stats');
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refresh: fetchStats };
}
