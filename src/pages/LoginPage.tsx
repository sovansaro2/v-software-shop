import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayInput, ClayTextarea } from '../components/ui/ClayInput';
import { StoreLogo } from '../components/layout/StoreLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguageStore, type AppLanguage } from '../store/languageStore';
import { useToastStore } from '../store/toastStore';
import { getTranslations } from '../i18n/translations';
import {
  ACCOUNT_CONSTRAINTS,
  normalizeUsername,
  PREFERRED_PLATFORMS,
  suggestUsernameFromEmail,
  validateRegistrationInput,
  type PreferredPlatform,
  type ValidationErrors,
} from '../lib/accountValidation';
import {
  checkUsernameAvailability,
  completeUserRegistration,
} from '../services/accountService';

function GoogleLogoIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'V').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function LoginPage() {
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const showToast = useToastStore((state) => state.showToast);
  const t = getTranslations(lang);
  const navigate = useNavigate();

  const {
    authReady,
    user,
    profile,
    profileLoading,
    needsOnboarding,
    signInWithGoogle,
    signOutUser,
    applyAccountBundle,
  } = useAuth();

  // Signed-out tab switcher
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [googleBusy, setGoogleBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Registration onboarding state
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPlatform, setRegPlatform] = useState<PreferredPlatform>('all');
  const [regLanguage, setRegLanguage] = useState<AppLanguage>(lang);
  const [regPhone, setRegPhone] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regErrors, setRegErrors] = useState<ValidationErrors>({});
  const [regSubmitError, setRegSubmitError] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');

  // Redirect already signed-in & onboarded users straight to Personal Space
  useEffect(() => {
    if (!authReady || profileLoading) return;
    if (user && profile?.onboardingCompleted) {
      navigate('/account', { replace: true });
    }
  }, [authReady, profileLoading, user, profile, navigate]);

  // Pre-fill onboarding fields when a new Google user signs in
  useEffect(() => {
    if (!user || !needsOnboarding) return;
    setRegDisplayName((prev) => prev || user.displayName || '');
    setRegUsername(
      (prev) => prev || suggestUsernameFromEmail(user.email, user.displayName)
    );
    setRegLanguage(lang);
  }, [user, needsOnboarding, lang]);

  // Debounced live username availability check during registration onboarding
  useEffect(() => {
    if (!user || !needsOnboarding) {
      setUsernameStatus('idle');
      return;
    }

    const normalized = regUsername.trim().toLowerCase();
    if (
      normalized.length < ACCOUNT_CONSTRAINTS.USERNAME_MIN ||
      normalized.length > ACCOUNT_CONSTRAINTS.USERNAME_MAX ||
      !ACCOUNT_CONSTRAINTS.USERNAME_PATTERN.test(normalized)
    ) {
      setUsernameStatus('idle');
      return;
    }

    let cancelled = false;
    setUsernameStatus('checking');

    const timer = window.setTimeout(async () => {
      try {
        const res = await checkUsernameAvailability(normalized, user.uid);
        if (!cancelled) {
          setUsernameStatus(res.available ? 'available' : 'taken');
        }
      } catch {
        if (!cancelled) {
          setUsernameStatus('idle');
        }
      }
    }, 380);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [regUsername, user, needsOnboarding]);

  const handleGoogleAuth = async () => {
    setAuthError(null);
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError(t.login.popupClosed);
      } else if (code === 'auth/popup-blocked') {
        setAuthError(t.login.popupBlocked);
      } else {
        setAuthError(t.login.authFailed);
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleCompleteRegistration = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;

    setRegSubmitError(null);
    const payload = {
      displayName: regDisplayName,
      username: regUsername,
      preferredPlatform: regPlatform,
      preferredLanguage: regLanguage,
      phone: regPhone,
      organization: regOrg,
      bio: regBio,
    };

    const validationErrors = validateRegistrationInput(payload, lang);
    if (usernameStatus === 'taken') {
      validationErrors.username = t.login.usernameTaken;
    }

    if (Object.keys(validationErrors).length > 0) {
      setRegErrors(validationErrors);
      return;
    }

    setRegErrors({});
    setRegSubmitting(true);

    try {
      const bundle = await completeUserRegistration(user, payload);
      applyAccountBundle(bundle);
      if (bundle.profile?.preferredLanguage) {
        setLang(bundle.profile.preferredLanguage);
      }
      showToast(t.login.regSuccessToast, 'success');
      navigate('/account', { replace: true });
    } catch (err) {
      if (err instanceof Error && err.message === 'USERNAME_TAKEN') {
        setUsernameStatus('taken');
        setRegErrors({ username: t.login.usernameTaken });
      } else {
        setRegSubmitError(t.login.regErrorGeneric);
      }
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast(t.login.signedOutToast, 'info');
    navigate('/login', { replace: true });
  };

  // --- LOADING STATE ---
  if (!authReady || (user && profileLoading)) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <Loader2
            className="h-5 w-5 animate-spin text-[color:var(--mut)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[color:var(--mut)]">{t.login.loadingAccount}</p>
        </ClayCard>
      </div>
    );
  }

  // --- STATE A: SIGNED OUT (CALM MINIMAL ENTRY) ---
  if (!user) {
    return (
      <div className="mx-auto max-w-[420px] py-4 sm:py-10">
        <ClayCard className="p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <StoreLogo />
            <h1 className="mt-5 text-xl font-bold text-[color:var(--tx)]">
              {authTab === 'signin' ? t.login.signInTitle : t.login.registerTitle}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--mut)]">
              {t.login.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            className="mt-7 grid grid-cols-2 gap-1 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'signin'}
              onClick={() => {
                setAuthTab('signin');
                setAuthError(null);
              }}
              className={`min-h-[38px] rounded-[9px] text-xs font-semibold cursor-pointer transition-colors ${
                authTab === 'signin'
                  ? 'bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.14]'
                  : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
              }`}
            >
              {t.login.signInTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'register'}
              onClick={() => {
                setAuthTab('register');
                setAuthError(null);
              }}
              className={`min-h-[38px] rounded-[9px] text-xs font-semibold cursor-pointer transition-colors ${
                authTab === 'register'
                  ? 'bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.14]'
                  : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
              }`}
            >
              {t.login.registerTab}
            </button>
          </div>

          <div className="mt-6">
            <ClayButton
              type="button"
              fullWidth
              size="lg"
              disabled={googleBusy}
              onClick={handleGoogleAuth}
            >
              {googleBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <GoogleLogoIcon />
              )}
              <span>
                {googleBusy
                  ? t.login.signingIn
                  : authTab === 'signin'
                    ? t.login.continueWithGoogle
                    : t.login.registerWithGoogle}
              </span>
            </ClayButton>
          </div>

          {authTab === 'register' && (
            <p className="mt-4 text-center text-xs leading-relaxed text-[color:var(--mut)]">
              {t.login.registerStepsNote}
            </p>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 p-3 text-xs leading-relaxed text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <p className="mt-6 border-t border-[color:var(--line)] pt-4 text-center text-xs text-[color:var(--mut)]">
            {t.login.securityNote}
          </p>
        </ClayCard>
      </div>
    );
  }

  // --- STATE B: COMPLETE FULL REGISTRATION (ORDERLY SINGLE SHEET) ---
  if (needsOnboarding) {
    return (
      <div className="mx-auto max-w-2xl py-3 sm:py-8">
        <ClayCard className="p-6 sm:p-9">
          {/* Header with connected Google identity */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--line)] pb-6">
            <div className="flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account avatar'}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl border border-[color:var(--line)] object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1A1815] text-sm font-bold text-[#FAF7F0] dark:bg-[#F5F3EE] dark:text-[#0B0C14]">
                  {getInitials(user.displayName, user.email)}
                </div>
              )}
              <div>
                <h1 className="text-lg font-bold text-[color:var(--tx)]">
                  {t.login.completeRegTitle}
                </h1>
                <p className="mt-0.5 text-xs text-[color:var(--mut)]">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] cursor-pointer"
            >
              {t.login.switchAccount}
            </button>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[color:var(--mut)]">
            {t.login.completeRegSubtitle}
          </p>

          <form onSubmit={handleCompleteRegistration} className="mt-7 space-y-7">
            {/* Section 1: Basic Information */}
            <section className="space-y-4">
              <h2 className="text-xs font-semibold text-[color:var(--mut)]">
                {t.login.sectionBasic}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ClayInput
                  label={t.login.fullName}
                  type="text"
                  placeholder={t.support.namePlaceholder}
                  value={regDisplayName}
                  onChange={(e) => setRegDisplayName(e.target.value)}
                  maxLength={ACCOUNT_CONSTRAINTS.DISPLAY_NAME_MAX}
                  error={regErrors.displayName}
                  required
                />

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="reg-username"
                      className="text-xs font-semibold text-[color:var(--tx)]"
                    >
                      {t.login.username}
                    </label>
                    {usernameStatus === 'checking' && (
                      <span className="text-[11px] text-[color:var(--mut)]">
                        {t.login.usernameChecking}
                      </span>
                    )}
                    {usernameStatus === 'available' && (
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {t.login.usernameAvailable}
                      </span>
                    )}
                    {usernameStatus === 'taken' && (
                      <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        {t.login.usernameTaken}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[color:var(--mut)]"
                    >
                      @
                    </span>
                    <input
                      id="reg-username"
                      type="text"
                      value={regUsername}
                      onChange={(e) =>
                        setRegUsername(normalizeUsername(e.target.value))
                      }
                      placeholder={t.login.usernamePlaceholder}
                      maxLength={ACCOUNT_CONSTRAINTS.USERNAME_MAX}
                      required
                      className="glass-input min-h-[44px] w-full pl-8 pr-3.5 py-2 text-sm text-[color:var(--tx)] transition-all duration-150 focus:outline-none"
                    />
                  </div>
                  {regErrors.username ? (
                    <p className="text-xs font-medium text-rose-600" role="alert">
                      {regErrors.username}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[color:var(--mut)]">
                      {t.login.usernameHint}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <ClayTextarea
                  label={t.login.bio}
                  rows={2}
                  placeholder={t.login.bioPlaceholder}
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  maxLength={ACCOUNT_CONSTRAINTS.BIO_MAX}
                  error={regErrors.bio}
                />
                <p className="mt-1 text-right text-[11px] tabular-nums text-[color:var(--mut)]">
                  {regBio.trim().length}/{ACCOUNT_CONSTRAINTS.BIO_MAX}
                </p>
              </div>
            </section>

            {/* Section 2: Preferences */}
            <section className="space-y-4 border-t border-[color:var(--line)] pt-6">
              <h2 className="text-xs font-semibold text-[color:var(--mut)]">
                {t.login.sectionPreferences}
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[color:var(--tx)]">
                    {t.login.preferredPlatform}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PREFERRED_PLATFORMS.map((platform) => {
                      const active = regPlatform === platform;
                      return (
                        <button
                          key={platform}
                          type="button"
                          onClick={() => setRegPlatform(platform)}
                          className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#1A1815] text-[#FAF7F0] dark:bg-[#F5F3EE] dark:text-[#0B0C14]'
                              : 'border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                          }`}
                        >
                          {platform === 'all' ? t.login.platformAll : platform}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-[color:var(--tx)]">
                    {t.login.preferredLanguage}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 max-w-[240px]">
                    {(['km', 'en'] as const).map((code) => {
                      const active = regLanguage === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setRegLanguage(code)}
                          className={`min-h-[36px] whitespace-nowrap rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#1A1815] text-[#FAF7F0] dark:bg-[#F5F3EE] dark:text-[#0B0C14]'
                              : 'border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                          }`}
                        >
                          {code === 'km' ? 'ភាសាខ្មែរ' : 'English'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Private Contact */}
            <section className="space-y-4 border-t border-[color:var(--line)] pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xs font-semibold text-[color:var(--mut)]">
                  {t.login.sectionPrivate}
                </h2>
                <span className="text-[11px] text-[color:var(--mut)]">
                  {t.login.privateOnlyYou}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ClayInput
                  label={t.login.phone}
                  type="tel"
                  placeholder={t.login.phonePlaceholder}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  maxLength={ACCOUNT_CONSTRAINTS.PHONE_MAX}
                  error={regErrors.phone}
                />
                <ClayInput
                  label={t.login.organization}
                  type="text"
                  placeholder={t.login.organizationPlaceholder}
                  value={regOrg}
                  onChange={(e) => setRegOrg(e.target.value)}
                  maxLength={ACCOUNT_CONSTRAINTS.ORG_MAX}
                  error={regErrors.organization}
                />
              </div>
            </section>

            {regSubmitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 p-3 text-xs text-rose-600 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{regSubmitError}</span>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-[color:var(--line)] pt-5">
              <ClayButton
                type="submit"
                size="lg"
                disabled={
                  regSubmitting ||
                  usernameStatus === 'checking' ||
                  usernameStatus === 'taken'
                }
              >
                {regSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {regSubmitting ? t.login.completingReg : t.login.completeRegBtn}
                </span>
              </ClayButton>
            </div>
          </form>
        </ClayCard>
      </div>
    );
  }

  // Redirecting completed user to Personal Space (/account)
  return (
    <div className="mx-auto max-w-md py-12">
      <ClayCard className="flex flex-col items-center justify-center gap-3 p-10 text-center">
        <Loader2
          className="h-5 w-5 animate-spin text-[color:var(--mut)]"
          aria-hidden="true"
        />
        <p className="text-sm text-[color:var(--mut)]">{t.login.loadingAccount}</p>
      </ClayCard>
    </div>
  );
}
