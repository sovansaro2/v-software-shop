import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppLanguage = 'km' | 'en';

interface LanguageState {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
}

function syncHtmlLang(lang: AppLanguage) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      lang: 'km',
      setLang: (lang) => {
        syncHtmlLang(lang);
        set({ lang });
      },
      toggleLang: () => {
        const next: AppLanguage = get().lang === 'km' ? 'en' : 'km';
        syncHtmlLang(next);
        set({ lang: next });
      },
    }),
    {
      name: 'softly-lang-v1',
      onRehydrateStorage: () => (state) => {
        if (state?.lang) {
          syncHtmlLang(state.lang);
        }
      },
    }
  )
);
