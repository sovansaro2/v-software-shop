import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FileText,
  Gamepad2,
  Globe,
  HelpCircle,
  Info,
  Laptop,
  LayoutGrid,
  Moon,
  PlusCircle,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  Sun,
  User,
} from 'lucide-react';
import { getProductTagline } from '../../data/products';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/AuthContext';
import { ProductAppIcon } from '../products/ProductAppIcon';
import { useLanguageStore } from '../../store/languageStore';
import { useThemeStore } from '../../store/themeStore';
import { getTranslations } from '../../i18n/translations';
import type { Product } from '../../types/product';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

type CommandGroup = 'apps' | 'pages' | 'actions';

interface CommandItem {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle?: string;
  meta?: string;
  keywords: string;
  icon: ReactNode;
  onSelect: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const lang = useLanguageStore((state) => state.lang);
  const toggleLang = useLanguageStore((state) => state.toggleLang);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const { allAvailableProducts } = useCatalog();
  const { user, isAdmin, needsOnboarding } = useAuth();
  const t = getTranslations(lang);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const appItems: CommandItem[] = allAvailableProducts.map((product: Product) => {
      const targetPath =
        product.deviceType === 'mobile'
          ? `/mobile?app=${product.slug}`
          : `/?app=${product.slug}`;
      const priceText = product.isFree
        ? t.panel.free
        : `$${product.price ?? 0}`;

      return {
        id: `app:${product.id}`,
        group: 'apps',
        title: product.name,
        subtitle: getProductTagline(product, lang),
        meta: `v${product.version} · ${priceText}`,
        keywords: [
          product.name,
          product.tagline,
          product.taglineEn,
          product.category,
          product.deviceType,
          product.version,
          ...product.platforms,
        ]
          .join(' ')
          .toLowerCase(),
        icon: (
          <ProductAppIcon
            iconId={product.icon}
            size="xs"
            className="!h-8 !w-8 shrink-0"
          />
        ),
        onSelect: () => {
          navigate(targetPath);
          onClose();
        },
      };
    });

    const accountPath = user && !needsOnboarding ? '/account' : '/login';

    const pageItems: CommandItem[] = [
      {
        id: 'page:desktop',
        group: 'pages',
        title: t.nav.desktop,
        subtitle: '/',
        keywords: `desktop home កុំព្យូទ័រ ផ្ទាំងដើម ${t.nav.desktop}`.toLowerCase(),
        icon: <Laptop className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/');
          onClose();
        },
      },
      {
        id: 'page:mobile',
        group: 'pages',
        title: t.nav.mobile,
        subtitle: '/mobile',
        keywords: `mobile ios android ទូរស័ព្ទ ${t.nav.mobile}`.toLowerCase(),
        icon: <Smartphone className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/mobile');
          onClose();
        },
      },
      {
        id: 'page:products',
        group: 'pages',
        title: t.nav.catalog,
        subtitle: '/products',
        keywords: `catalog products bento all apps បញ្ជី កម្មវិធី ${t.nav.catalog}`.toLowerCase(),
        icon: <LayoutGrid className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/products');
          onClose();
        },
      },
      {
        id: 'page:games',
        group: 'pages',
        title: t.nav.games,
        subtitle: '/games',
        keywords: `games game play ហ្គេម ${t.nav.games}`.toLowerCase(),
        icon: <Gamepad2 className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/games');
          onClose();
        },
      },
      {
        id: 'page:support',
        group: 'pages',
        title: t.nav.support,
        subtitle: '/support',
        keywords: `support help faq contact ជំនួយ សំណួរ ${t.nav.support}`.toLowerCase(),
        icon: <HelpCircle className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/support');
          onClose();
        },
      },
      {
        id: 'page:about',
        group: 'pages',
        title: t.nav.about,
        subtitle: '/about',
        keywords: `about v software អំពីយើង ${t.nav.about}`.toLowerCase(),
        icon: <Info className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/about');
          onClose();
        },
      },
      {
        id: 'page:account',
        group: 'pages',
        title: user ? t.nav.account : t.nav.login,
        subtitle: accountPath,
        keywords: `account profile login sign in គណនី ចូល ${t.nav.account} ${t.nav.login}`.toLowerCase(),
        icon: <User className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          navigate(accountPath);
          onClose();
        },
      },
      ...(isAdmin
        ? [
            {
              id: 'page:manage',
              group: 'pages' as const,
              title: t.nav.manage,
              subtitle: '/manage',
              keywords: `manage admin dashboard studio គ្រប់គ្រង ${t.nav.manage}`.toLowerCase(),
              icon: <Settings2 className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
              onSelect: () => {
                navigate('/manage');
                onClose();
              },
            },
            {
              id: 'page:manage-new',
              group: 'pages' as const,
              title: t.search.actionNewApp,
              subtitle: '/manage/new',
              keywords: `new create add app studio បន្ថែម ថ្មី ${t.search.actionNewApp}`.toLowerCase(),
              icon: <PlusCircle className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
              onSelect: () => {
                navigate('/manage/new');
                onClose();
              },
            },
          ]
        : []),
      {
        id: 'page:privacy',
        group: 'pages',
        title: t.footer.privacy,
        subtitle: '/privacy',
        keywords: `privacy policy legal ឯកជនភាព ${t.footer.privacy}`.toLowerCase(),
        icon: <ShieldCheck className="h-4 w-4 text-[color:var(--mut)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/privacy');
          onClose();
        },
      },
      {
        id: 'page:terms',
        group: 'pages',
        title: t.footer.terms,
        subtitle: '/terms',
        keywords: `terms license legal លក្ខខណ្ឌ ${t.footer.terms}`.toLowerCase(),
        icon: <FileText className="h-4 w-4 text-[color:var(--mut)]" aria-hidden="true" />,
        onSelect: () => {
          navigate('/terms');
          onClose();
        },
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'action:lang',
        group: 'actions',
        title: t.search.actionToggleLang,
        meta: lang === 'km' ? 'KM → EN' : 'EN → KM',
        keywords: 'language khmer english km en switch toggle ភាសា ខ្មែរ អង់គ្លេស ប្ដូរ',
        icon: <Globe className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />,
        onSelect: () => {
          toggleLang();
          onClose();
        },
      },
      {
        id: 'action:theme',
        group: 'actions',
        title: isDark
          ? t.search.actionToggleThemeLight
          : t.search.actionToggleThemeDark,
        meta: isDark ? 'DARK → LIGHT' : 'LIGHT → DARK',
        keywords: 'theme dark light mode appearance switch toggle ផ្ទៃ ងងឹត ភ្លឺ ប្ដូរ',
        icon: isDark ? (
          <Sun className="h-4 w-4 text-[#E8C98F]" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />
        ),
        onSelect: () => {
          toggleTheme();
          onClose();
        },
      },
    ];

    return [...appItems, ...pageItems, ...actionItems];
  }, [
    allAvailableProducts,
    isAdmin,
    isDark,
    lang,
    navigate,
    needsOnboarding,
    onClose,
    t,
    toggleLang,
    toggleTheme,
    user,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show top apps + key pages + all actions when query is empty
      const apps = allItems.filter((i) => i.group === 'apps').slice(0, 6);
      const pages = allItems.filter((i) => i.group === 'pages').slice(0, 5);
      const actions = allItems.filter((i) => i.group === 'actions');
      return [...apps, ...pages, ...actions];
    }
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.keywords.includes(q)
    );
  }, [allItems, query]);

  // Keep active index within bounds when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (activeIndex >= filteredItems.length && filteredItems.length > 0) {
      setActiveIndex(filteredItems.length - 1);
    }
  }, [activeIndex, filteredItems.length]);

  // Scroll active row into view cleanly
  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-cmd-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const groupedSections: Array<{
    group: CommandGroup;
    label: string;
    items: Array<{ item: CommandItem; flatIndex: number }>;
  }> = [];

  const groupLabels: Record<CommandGroup, string> = {
    apps: t.search.groupApps,
    pages: t.search.groupPages,
    actions: t.search.groupActions,
  };

  (['apps', 'pages', 'actions'] as CommandGroup[]).forEach((group) => {
    const entries: Array<{ item: CommandItem; flatIndex: number }> = [];
    filteredItems.forEach((item, flatIndex) => {
      if (item.group === group) {
        entries.push({ item, flatIndex });
      }
    });
    if (entries.length > 0) {
      groupedSections.push({
        group,
        label: groupLabels[group],
        items: entries,
      });
    }
  });

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (filteredItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredItems[activeIndex];
      if (target) target.onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0C0B0A]/52 px-4 pt-[11vh] dark:bg-[#05060C]/72"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.search.title}
        className="glass-panel w-full max-w-[560px] overflow-hidden rounded-2xl shadow-[var(--shadow-panel)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 border-b border-[color:var(--line)] px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-[color:var(--bronze)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            aria-label={t.search.title}
            className="w-full bg-transparent text-[14px] text-[color:var(--tx)] outline-none placeholder:text-[color:var(--mut)]"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[color:var(--mut)] transition hover:text-[color:var(--tx)] cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Grouped Command List */}
        <div
          ref={listRef}
          role="listbox"
          className="glass-scroll max-h-[380px] overflow-y-auto p-2"
        >
          {groupedSections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Compass
                className="mb-2 h-5 w-5 text-[color:var(--mut)] opacity-60"
                aria-hidden="true"
              />
              <p className="text-[13px] text-[color:var(--mut)]">
                {t.search.emptyPrefix} &ldquo;{query}&rdquo;{t.search.emptySuffix}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {groupedSections.map((section) => (
                <div key={section.group}>
                  <div className="px-2.5 pb-1 pt-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[color:var(--mut)]">
                    {section.label}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map(({ item, flatIndex }) => {
                      const isActive = flatIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          data-cmd-index={flatIndex}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.onSelect}
                          className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                            isActive
                              ? 'bg-[color:var(--ink)]/[0.08] text-[color:var(--tx)] dark:bg-white/[0.11]'
                              : 'text-[color:var(--tx)] hover:bg-[color:var(--surface-soft)]'
                          }`}
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[color:var(--surface-soft)]">
                            {item.icon}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-semibold text-[color:var(--tx)]">
                              {item.title}
                            </div>
                            {item.subtitle && (
                              <div
                                className={`truncate text-[11px] text-[color:var(--mut)] ${
                                  item.group === 'pages' ? 'font-mono' : ''
                                }`}
                              >
                                {item.subtitle}
                              </div>
                            )}
                          </div>

                          {item.meta && (
                            <span className="shrink-0 font-mono text-[11px] text-[color:var(--mut)] tabular-nums">
                              {item.meta}
                            </span>
                          )}

                          {isActive && (
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[color:var(--bronze)]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Minimal Keyboard Hint Footer */}
        <div className="flex items-center justify-between border-t border-[color:var(--line)] px-4 py-2 font-mono text-[10px] text-[color:var(--mut)]">
          <div className="flex items-center gap-3">
            <span>↑↓ {t.search.hintNav}</span>
            <span>↵ {t.search.hintOpen}</span>
            <span>Esc {t.search.hintClose}</span>
          </div>
          <span className="opacity-70">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
