import { create } from 'zustand';

export type AppTheme = 'light' | 'dark';
export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'v-software-theme';

function getSystemTheme(): AppTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function resolveTheme(preference: ThemePreference): AppTheme {
  return preference === 'system' ? getSystemTheme() : preference;
}

function applyThemeToDocument(theme: AppTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

function readInitialPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

const initialPreference = readInitialPreference();
const initialResolved = resolveTheme(initialPreference);
applyThemeToDocument(initialResolved);

interface ThemeState {
  /** Resolved active theme ('light' | 'dark') — single source of truth for styling */
  theme: AppTheme;
  /** User preference ('light' | 'dark' | 'system') */
  themePreference: ThemePreference;
  setTheme: (theme: AppTheme) => void;
  setThemePreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialResolved,
  themePreference: initialPreference,
  setTheme: (theme) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    applyThemeToDocument(theme);
    set({ theme, themePreference: theme });
  },
  setThemePreference: (themePreference) => {
    const resolved = resolveTheme(themePreference);
    try {
      window.localStorage.setItem(STORAGE_KEY, themePreference);
    } catch {
      // Ignore storage access errors
    }
    applyThemeToDocument(resolved);
    set({ themePreference, theme: resolved });
  },
  toggleTheme: () =>
    set((state) => {
      const next: AppTheme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      applyThemeToDocument(next);
      return { theme: next, themePreference: next };
    }),
}));

// Keep System Default theme live-synced with OS color scheme changes
if (typeof window !== 'undefined' && window.matchMedia) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const handleSystemChange = () => {
    const currentPref = useThemeStore.getState().themePreference;
    if (currentPref === 'system') {
      const resolved = getSystemTheme();
      applyThemeToDocument(resolved);
      useThemeStore.setState({ theme: resolved });
    }
  };
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', handleSystemChange);
  }
}
