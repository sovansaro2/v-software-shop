import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Globe, Moon, Search, Sun } from 'lucide-react';
import { MobileDrawer, MobileMenuTrigger } from './MobileDrawer';
import { StoreLogo } from './StoreLogo';

const CommandPalette = lazy(() =>
  import('./CommandPalette').then((mod) => ({
    default: mod.CommandPalette,
  }))
);
import { useLanguageStore } from '../../store/languageStore';
import { useThemeStore } from '../../store/themeStore';
import { useAuth } from '../../context/AuthContext';
import { getTranslations } from '../../i18n/translations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MOTION_TRANSITION } from '../../lib/motion';

function Clock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="font-mono hidden text-[12.5px] text-[color:var(--mut)] tabular-nums sm:block">
      {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}

export function ClayNavigation() {
  const location = useLocation();
  const lang = useLanguageStore((state) => state.lang);
  const toggleLang = useLanguageStore((state) => state.toggleLang);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const { user, profile, isAdmin, needsOnboarding } = useAuth();
  const t = getTranslations(lang);
  const prefersReduced = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global ⌘K / Ctrl+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const menuItems = [
    { label: t.nav.desktop, to: '/' },
    { label: t.nav.mobile, to: '/mobile' },
    { label: t.nav.catalog, to: '/products' },
    { label: t.nav.games, to: '/games' },
    { label: t.nav.support, to: '/support' },
    { label: t.nav.about, to: '/about' },
    ...(isAdmin ? [{ label: t.nav.manage, to: '/manage' }] : []),
  ];

  const isDark = theme === 'dark';
  const accountRoute = user && !needsOnboarding ? '/account' : '/login';
  const isAccountActive =
    location.pathname === '/login' || location.pathname === '/account';
  const accountLabel =
    profile?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    t.nav.login;
  const avatarUrl =
    profile !== null ? profile.photoURL : user?.photoURL || '';

  return (
    <>
      <header className="glass-menubar fixed left-0 right-0 top-[env(safe-area-inset-top,0px)] z-20 flex h-12 items-center gap-1.5 border-x-0 border-t-0 px-4 select-none">
        {/* Brand Lockup — Sculpted V Software Architectural Emblem */}
        <Link
          to="/"
          aria-label="V Software Home"
          className="mr-4 flex shrink-0 items-center transition-opacity hover:opacity-95"
        >
          <StoreLogo size="xs" />
        </Link>

        {/* Menu Items with Spring Gliding Active Indicator */}
        {menuItems.map((item) => {
          const active =
            item.to === '/'
              ? location.pathname === '/'
              : item.to === '/products'
                ? location.pathname.startsWith('/products')
                : item.to === '/games'
                  ? location.pathname.startsWith('/games')
                  : item.to === '/manage'
                    ? location.pathname.startsWith('/manage')
                    : location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative hidden shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13.5px] transition sm:block ${
                active
                  ? 'font-semibold text-[color:var(--tx)]'
                  : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="softly-nav-active"
                  transition={prefersReduced ? { duration: 0 } : MOTION_TRANSITION.navIndicator}
                  className="absolute inset-0 -z-10 rounded-lg bg-[color:var(--ink)]/[0.08] dark:bg-white/[0.11]"
                />
              )}
              {item.label}
            </Link>
          );
        })}

        <span className="flex-1" />

        {/* Command Palette Trigger (⌘K / Ctrl+K) */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label={t.nav.searchLabel}
          title={`${t.nav.searchTooltip} (⌘K)`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] cursor-pointer"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <kbd className="hidden font-mono text-[11px] font-medium opacity-75 md:inline">
            ⌘K
          </kbd>
        </button>

        {/* Dark / Light Cosmic Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? t.nav.switchToLight : t.nav.switchToDark}
          title={isDark ? t.nav.switchToLight : t.nav.switchToDark}
          aria-pressed={isDark}
          className="rounded-lg p-2 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-[#E8C98F]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />
          )}
        </button>

        {/* Language Switcher (KH / EN) */}
        <button
          type="button"
          onClick={toggleLang}
          aria-label={t.nav.switchLanguage}
          title={t.nav.switchLanguage}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]"
        >
          <Globe className="h-4 w-4 text-[color:var(--bronze)]" aria-hidden="true" />
          <span>{lang === 'km' ? 'ខ្មែរ' : 'EN'}</span>
        </button>

        {/* Live 24h Clock */}
        <Clock />

        {/* Login / Signed-In Account Chip */}
        <Link
          to={accountRoute}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13.5px] transition ${
            isAccountActive
              ? 'bg-[color:var(--ink)]/[0.08] font-semibold text-[color:var(--tx)] dark:bg-white/[0.11]'
              : 'text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
          }`}
        >
          {user && (
            <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[color:var(--line)] bg-[color:var(--ink)] text-[10px] font-bold text-[color:var(--ivory)]">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                accountLabel.slice(0, 1).toUpperCase()
              )}
            </span>
          )}
          <span className="max-w-[110px] truncate">{accountLabel}</span>
        </Link>

        <div className="sm:hidden">
          <MobileMenuTrigger onOpen={() => setMobileOpen(true)} />
        </div>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
}
