import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StoreLogo } from './StoreLogo';
import { ClayModal } from '../ui/ClayModal';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

export function Footer() {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <>
      <footer className="mt-12 border-t border-[color:var(--line)] bg-[color:var(--glass)] px-4 py-6 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="V Software Home">
              <StoreLogo size="sm" />
            </Link>
            <span className="text-xs text-[color:var(--mut)]">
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
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="cursor-pointer transition-colors hover:text-[color:var(--tx)]"
            >
              {t.footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="cursor-pointer transition-colors hover:text-[color:var(--tx)]"
            >
              {t.footer.terms}
            </button>
          </nav>
        </div>
      </footer>

      <ClayModal
        open={legalModal === 'privacy'}
        onClose={() => setLegalModal(null)}
        title="Privacy Policy"
      >
        <div className="space-y-3 text-sm leading-relaxed text-[color:var(--mut)]">
          <p>
            V Software respects your privacy. This storefront currently runs in
            frontend preview mode with local preferences stored in your browser.
          </p>
          <p>
            No personal payment details, credentials, or analytics profiles are
            collected or transmitted by this frontend preview.
          </p>
        </div>
      </ClayModal>

      <ClayModal
        open={legalModal === 'terms'}
        onClose={() => setLegalModal(null)}
        title="Terms of Use"
      >
        <div className="space-y-3 text-sm leading-relaxed text-[color:var(--mut)]">
          <p>
            All desktop software titles, pricing, and checkout screens shown in
            this storefront are demonstration data prepared for review prior to
            commercial launch.
          </p>
          <p>
            Digital software licenses are issued per individual user once a
            verified payment provider (such as KHQR or ABA PayWay) and license
            server are configured on the backend.
          </p>
        </div>
      </ClayModal>
    </>
  );
}
