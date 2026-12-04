import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Globe, Search } from 'lucide-react';
import { MobileDrawer, MobileMenuTrigger } from './MobileDrawer';
import { SearchModal } from './SearchModal';
import { StoreLogo } from './StoreLogo';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

function Clock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="hidden text-[13px] text-[color:var(--mut)] tabular-nums sm:block">
      {time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}

export function ClayNavigation() {
  const location = useLocation();
  const lang = useLanguageStore((state) => state.lang);
  const toggleLang = useLanguageStore((state) => state.toggleLang);
  const t = getTranslations(lang);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const menuItems = [
    { label: t.nav.desktop, to: '/' },
    { label: t.nav.mobile, to: '/mobile' },
    { label: t.nav.support, to: '/support' },
    { label: t.nav.about, to: '/about' },
  ];

  return (
    <>
      <header className="glass fixed left-0 right-0 top-[env(safe-area-inset-top,0px)] z-20 flex h-10 items-center gap-1 border-x-0 border-t-0 px-3.5 select-none">
        {/* Brand Lockup — Sculpted V Software Architectural Emblem */}
        <Link
          to="/"
          aria-label="V Software Home"
          className="mr-3.5 flex shrink-0 items-center transition-opacity hover:opacity-95"
        >
          <StoreLogo size="xs" />
        </Link>

        {/* Menu Items with Spring Gliding Active Indicator */}
        {menuItems.map((item) => {
          const active =
            item.to === '/'
              ? location.pathname === '/' ||
                location.pathname.startsWith('/products')
              : location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative hidden shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[13px] transition sm:block ${
                active
                  ? 'font-semibold text-[color:var(--tx)]'
                  : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="softly-nav-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-[#1A1815]/[0.08]"
                />
              )}
              {item.label}
            </Link>
          );
        })}

        <span className="flex-1" />

        {/* Spotlight Search Button */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label={t.nav.searchLabel}
          title={t.nav.searchTooltip}
          className="rounded-lg p-1.5 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Language Switcher (KH / EN) */}
        <button
          type="button"
          onClick={toggleLang}
          aria-label={t.nav.switchLanguage}
          title={t.nav.switchLanguage}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-semibold text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]"
        >
          <Globe className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
          <span>{lang === 'km' ? 'ខ្មែរ' : 'EN'}</span>
        </button>

        {/* Live 24h Clock */}
        <Clock />

        {/* Login Button */}
        <Link
          to="/login"
          className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[13px] transition ${
            location.pathname === '/login'
              ? 'bg-[#1A1815]/[0.08] font-semibold text-[color:var(--tx)]'
              : 'text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
          }`}
        >
          {t.nav.login}
        </Link>

        <div className="sm:hidden">
          <MobileMenuTrigger onOpen={() => setMobileOpen(true)} />
        </div>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
