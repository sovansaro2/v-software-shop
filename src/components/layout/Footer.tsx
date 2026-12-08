import { Link } from 'react-router-dom';
import { StoreLogo } from './StoreLogo';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

export function Footer() {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <footer className="mt-12 border-t border-[color:var(--line)] bg-[color:var(--surface)] px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="V Software Home">
            <StoreLogo size="sm" />
          </Link>
          <span className="font-mono text-xs text-[color:var(--mut)]">
            &copy; {new Date().getFullYear()} V Software
          </span>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[color:var(--mut)]"
        >
          <Link to="/about" className="transition-colors hover:text-[color:var(--tx)]">
            {t.footer.about}
          </Link>
          <Link to="/support" className="transition-colors hover:text-[color:var(--tx)]">
            {t.footer.support}
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-[color:var(--tx)]">
            {t.footer.privacy}
          </Link>
          <Link to="/terms" className="transition-colors hover:text-[color:var(--tx)]">
            {t.footer.terms}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
