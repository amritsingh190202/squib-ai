'use client';

/**
 * ThemeContext - Dark/Light Mode Management
 * Handles system preference detection, localStorage persistence,
 * and smooth theme transitions.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

// ============================================
// TYPES
// ============================================

type Theme = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  mounted: boolean; // Prevents hydration mismatch
}

// ============================================
// CONTEXT
// ============================================

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// ============================================
// CONSTANTS
// ============================================

const STORAGE_KEY = 'squib-ai-theme';
const TRANSITION_CLASS = 'theme-transition';

// ============================================
// HELPER FUNCTIONS
// ============================================

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredTheme(): Theme | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return null;
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

// ============================================
// PROVIDER COMPONENT
// ============================================

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
}: ThemeProviderProps) {
  // Always start with default to prevent hydration mismatch
  const [theme, setThemeState] = useState<Theme>(defaultTheme);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('dark');
  const [mounted, setMounted] = useState(false);

  // Apply theme to document
  const applyTheme = useCallback((newResolvedTheme: ResolvedTheme) => {
    const root = document.documentElement;
    const body = document.body;

    // Add transition class for smooth color changes
    root.classList.add(TRANSITION_CLASS);
    body.classList.add(TRANSITION_CLASS);

    // Apply dark/light class
    if (newResolvedTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }

    // Remove transition class after animation completes
    const timeoutId = setTimeout(() => {
      root.classList.remove(TRANSITION_CLASS);
      body.classList.remove(TRANSITION_CLASS);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, []);

  // Set theme and persist
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);

    const newResolvedTheme = resolveTheme(newTheme);
    setResolvedTheme(newResolvedTheme);
    applyTheme(newResolvedTheme);
  }, [applyTheme]);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  }, [resolvedTheme, setTheme]);

  // Initialize theme on mount
  useEffect(() => {
    const storedTheme = getStoredTheme();
    const initialTheme = storedTheme || defaultTheme;
    const initialResolved = resolveTheme(initialTheme);

    setThemeState(initialTheme);
    setResolvedTheme(initialResolved);
    applyTheme(initialResolved);
    setMounted(true); // Mark as mounted after theme is applied
  }, [defaultTheme, applyTheme]);

  // Listen for system theme changes when using 'system' preference
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      const newResolvedTheme = e.matches ? 'dark' : 'light';
      setResolvedTheme(newResolvedTheme);
      applyTheme(newResolvedTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, applyTheme]);

  const value: ThemeContextValue = {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    mounted,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================
// HOOK
// ============================================

export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}

// ============================================
// SCRIPT FOR PREVENTING FLASH
// ============================================

// This script runs before React hydration to prevent flash
export const themeScript = `
  (function() {
    try {
      const storageKey = '${STORAGE_KEY}';
      const stored = localStorage.getItem(storageKey);
      
      function getSystemTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      
      let theme = stored;
      if (!theme || theme === 'system') {
        theme = getSystemTheme();
      }
      
      const root = document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
    } catch (e) {
      // If localStorage fails, default to dark
      document.documentElement.classList.add('dark');
    }
  })();
`;
