import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
}

export default function LegalPage({ kind }: LegalPageProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const content = kind === 'privacy' ? t.legal.privacy : t.legal.terms;
  const siblingRoute = kind === 'privacy' ? '/terms' : '/privacy';
  const siblingLabel = kind === 'privacy' ? t.footer.terms : t.footer.privacy;

  return (
    <div className="mx-auto max-w-[720px] space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--mut)] transition-colors hover:text-[color:var(--tx)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.legal.backHome}</span>
        </Link>

        <Link
          to={siblingRoute}
          className="text-xs font-medium text-[color:var(--bronze)] transition-opacity hover:opacity-80"
        >
          {siblingLabel}
        </Link>
      </div>

      <article className="studio-glass rounded-[24px] p-6 sm:p-8">
        <header className="border-b border-[color:var(--line)] pb-5">
          <p className="font-mono text-xs text-[color:var(--mut)]">
            {t.legal.updated}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold text-[color:var(--tx)] sm:text-3xl">
            {content.title}
          </h1>
          <p className="mt-2 text-sm text-[color:var(--mut)]">{content.lead}</p>
        </header>

        <div className="divide-y divide-[color:var(--line)]">
          {content.items.map((item, idx) => (
            <section
              key={item.heading}
              className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6"
            >
              <div className="flex items-baseline gap-2.5 sm:col-span-4">
                <span className="font-mono text-xs font-semibold text-[color:var(--bronze)]">
                  0{idx + 1}
                </span>
                <h2 className="text-sm font-bold text-[color:var(--tx)]">
                  {item.heading}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-[color:var(--tx-secondary)] sm:col-span-8">
                {item.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
