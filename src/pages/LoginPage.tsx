import { useState, type FormEvent } from 'react';
import { Info, Lock } from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayInput } from '../components/ui/ClayInput';
import { StoreLogo } from '../components/layout/StoreLogo';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';

export default function LoginPage() {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showBackendNotice, setShowBackendNotice] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setShowBackendNotice(true);
  };

  return (
    <div className="mx-auto max-w-md py-2 sm:py-6">
      <ClayCard className="p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <StoreLogo />
          <p className="mt-3 text-xs font-semibold text-[color:var(--bronze)]">
            {t.login.demoBadge}
          </p>
          <h1 className="mt-2 text-xl font-bold text-[color:var(--tx)]">
            {mode === 'signin' ? t.login.signInTitle : t.login.registerTitle}
          </h1>
          <p className="mt-1 text-xs text-[color:var(--mut)]">{t.login.subtitle}</p>
        </div>

        {/* Mode Switcher */}
        <div className="glass-well mt-6 grid grid-cols-2 gap-1.5 p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setShowBackendNotice(false);
            }}
            className={`min-h-[38px] rounded-[12px] text-xs font-bold cursor-pointer transition-colors ${
              mode === 'signin'
                ? 'bg-white text-[color:var(--tx)] shadow-xs'
                : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
            }`}
          >
            {t.login.signInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setShowBackendNotice(false);
            }}
            className={`min-h-[38px] rounded-[12px] text-xs font-bold cursor-pointer transition-colors ${
              mode === 'register'
                ? 'bg-white text-[color:var(--tx)] shadow-xs'
                : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
            }`}
          >
            {t.login.registerTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <ClayInput
              label={t.login.fullName}
              type="text"
              placeholder={t.support.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <ClayInput
            label={t.login.email}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <ClayInput
            label={t.login.password}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          <ClayButton type="submit" fullWidth size="lg" className="mt-2">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {mode === 'signin' ? t.login.signInBtn : t.login.registerBtn}
            </span>
          </ClayButton>
        </form>

        {showBackendNotice && (
          <div
            role="status"
            className="glass-well mt-5 flex items-start gap-2.5 p-4 text-xs leading-relaxed text-[color:var(--mut)]"
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--bronze)]"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-[color:var(--tx)]">{t.login.noticeTitle}</p>
              <p className="mt-1">{t.login.noticeBody}</p>
            </div>
          </div>
        )}
      </ClayCard>
    </div>
  );
}
