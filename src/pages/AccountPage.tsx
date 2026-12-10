import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  Check,
  ChevronRight,
  Globe,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Monitor,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { StudioPanel, PlatformVectorIcon } from '../components/studio/StudioGlass';
import { ClayInput, ClayTextarea } from '../components/ui/ClayInput';
import { ProfileHero3D } from '../components/account/ProfileHero3D';
import {
  AccountMobileNav,
  AccountSidebar,
  type AccountSectionId,
} from '../components/account/AccountSidebar';
import { AccountOverviewPanel } from '../components/account/AccountOverviewPanel';
import {
  AccountActionDock,
  type AccountSaveState,
} from '../components/account/AccountActionDock';
import {
  AccountUnsavedDialog,
  SignOutConfirmDialog,
} from '../components/account/AccountDialogs';
import { AvatarCropModal } from '../components/account/AvatarCropModal';
import { useAuth } from '../context/AuthContext';
import { useLanguageStore, type AppLanguage } from '../store/languageStore';
import {
  useThemeStore,
  type ThemePreference,
} from '../store/themeStore';
import { useToastStore } from '../store/toastStore';
import { getTranslations } from '../i18n/translations';
import {
  ACCOUNT_CONSTRAINTS,
  PREFERRED_PLATFORMS,
  validateProfileUpdateInput,
  type PreferredPlatform,
  type ValidationErrors,
} from '../lib/accountValidation';
import {
  deleteAccountAvatar,
  reauthenticateGoogleAccount,
  updateUserAccountProfile,
  uploadAccountAvatar,
} from '../services/accountService';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MOTION_TRANSITION } from '../lib/motion';

const ALLOWED_AVATAR_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);
const MAX_PRE_CROP_BYTES = 15 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function isManagedAvatarPath(url: string): boolean {
  return url.startsWith('/api/uploads/avatars/');
}

function GoogleBrandMark() {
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

type PendingAction =
  | { type: 'navigate'; to: string }
  | { type: 'signout' }
  | null;

export default function AccountPage() {
  const navigate = useNavigate();
  const lang = useLanguageStore((state) => state.lang);
  const setLang = useLanguageStore((state) => state.setLang);
  const theme = useThemeStore((state) => state.theme);
  const themePreference = useThemeStore((state) => state.themePreference);
  const setThemePreference = useThemeStore((state) => state.setThemePreference);
  const showToast = useToastStore((state) => state.showToast);
  const t = getTranslations(lang);
  const ps = t.personalSpace;
  const prefersReduced = useReducedMotion();

  const {
    authReady,
    user,
    profile,
    privateContact,
    isAdmin,
    profileLoading,
    needsOnboarding,
    signOutUser,
    refreshAccount,
    applyAccountBundle,
  } = useAuth();

  // Active workspace section
  const [activeSection, setActiveSection] = useState<AccountSectionId>('personal');

  // Unified draft state preserved across all sidebar tabs
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [preferredPlatform, setPreferredPlatform] =
    useState<PreferredPlatform>('all');
  const [preferredLanguage, setPreferredLanguage] = useState<AppLanguage>('km');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [photoURL, setPhotoURL] = useState('');

  // Validation & Save states
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [saveState, setSaveState] = useState<AccountSaveState>('idle');
  const [saveBannerError, setSaveBannerError] = useState<string | null>(null);

  // Avatar upload & crop states
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
  const cropObjectUrlRef = useRef<string | null>(null);
  const originalSelectedFileRef = useRef<File | null>(null);
  const lastAvatarFileRef = useRef<File | null>(null);
  const pendingUploadedAvatarsRef = useRef<Set<string>>(new Set());

  // Security re-authentication states
  const [reauthBusy, setReauthBusy] = useState(false);
  const [reauthError, setReauthError] = useState<string | null>(null);

  // Dialog states
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [signOutDialogOpen, setSignOutDialogOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Redirect unauthenticated or non-onboarded users cleanly to /login
  useEffect(() => {
    if (!authReady || profileLoading) return;
    if (!user || needsOnboarding) {
      navigate('/login', { replace: true });
    }
  }, [authReady, profileLoading, user, needsOnboarding, navigate]);

  // Hydrate draft from Firestore profile & private contact
  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setPreferredPlatform(profile.preferredPlatform);
    setPreferredLanguage(profile.preferredLanguage);
    setPhone(privateContact?.phone ?? '');
    setOrganization(privateContact?.organization ?? '');
    setPhotoURL(profile.photoURL ?? '');
    setFieldErrors({});
    setSaveBannerError(null);
  }, [profile, privateContact]);

  // Real-time section dirty detection
  const persistedPhotoURL = profile?.photoURL ?? '';
  const photoChangedPendingSave = Boolean(
    profile && photoURL.trim() !== persistedPhotoURL.trim()
  );

  const dirtySections = useMemo<Record<AccountSectionId, boolean>>(() => {
    if (!profile) {
      return {
        personal: false,
        preferences: false,
        security: false,
        privacy: false,
      };
    }

    const personalDirty =
      displayName.trim() !== profile.displayName ||
      bio.trim() !== profile.bio ||
      photoURL.trim() !== persistedPhotoURL.trim();

    const preferencesDirty =
      preferredPlatform !== profile.preferredPlatform ||
      preferredLanguage !== profile.preferredLanguage;

    const privacyDirty =
      phone.trim() !== (privateContact?.phone ?? '') ||
      organization.trim() !== (privateContact?.organization ?? '');

    return {
      personal: personalDirty,
      preferences: preferencesDirty,
      security: false,
      privacy: privacyDirty,
    };
  }, [
    profile,
    privateContact,
    displayName,
    bio,
    photoURL,
    persistedPhotoURL,
    preferredPlatform,
    preferredLanguage,
    phone,
    organization,
  ]);

  const hasChanges =
    dirtySections.personal ||
    dirtySections.preferences ||
    dirtySections.privacy;

  // Live validation so users get clear inline feedback and Save prevents invalid requests
  const liveValidationErrors = useMemo(() => {
    if (!profile) return {};
    return validateProfileUpdateInput(
      {
        displayName,
        preferredPlatform,
        preferredLanguage,
        phone,
        organization,
        bio,
        photoURL,
      },
      lang
    );
  }, [
    profile,
    displayName,
    preferredPlatform,
    preferredLanguage,
    phone,
    organization,
    bio,
    photoURL,
    lang,
  ]);

  const hasValidationErrors = Object.keys(liveValidationErrors).length > 0;

  // Sync saveState cleanly when edits occur after 'saved' or 'error'
  useEffect(() => {
    if (saveState === 'saving') return;
    if (hasChanges && (saveState === 'idle' || saveState === 'saved')) {
      setSaveState('dirty');
    } else if (!hasChanges && saveState === 'dirty') {
      setSaveState('idle');
    }
  }, [hasChanges, saveState]);

  // Browser tab unload protection while there are unsaved changes
  useEffect(() => {
    if (!hasChanges) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  // Formatted membership date
  const memberSinceText = useMemo(() => {
    if (!profile?.createdAt) return '—';
    try {
      const date = profile.createdAt.toDate();
      return date.toLocaleDateString(lang === 'km' ? 'km-KH' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  }, [profile, lang]);

  // Cleanup any unsaved temporary uploads
  const cleanupPendingUploads = useCallback((keepUrl?: string) => {
    const pending = Array.from(pendingUploadedAvatarsRef.current);
    pending.forEach((url) => {
      if (url !== keepUrl && isManagedAvatarPath(url)) {
        void deleteAccountAvatar(url);
      }
    });
    pendingUploadedAvatarsRef.current.clear();
    if (keepUrl && isManagedAvatarPath(keepUrl)) {
      pendingUploadedAvatarsRef.current.add(keepUrl);
    }
  }, []);

  const revokeCropObjectUrl = useCallback(() => {
    if (cropObjectUrlRef.current) {
      URL.revokeObjectURL(cropObjectUrlRef.current);
      cropObjectUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeCropObjectUrl();
    };
  }, [revokeCropObjectUrl]);

  // Open crop modal when user picks a local file
  const handleSelectAvatarFile = (file: File) => {
    setAvatarError(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError(ps.avatar.invalidType);
      return;
    }

    if (file.size > MAX_PRE_CROP_BYTES) {
      setAvatarError(ps.avatar.tooLarge);
      return;
    }

    originalSelectedFileRef.current = file;
    revokeCropObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    cropObjectUrlRef.current = objectUrl;
    setCropSourceUrl(objectUrl);
    setCropModalOpen(true);
  };

  // Re-open crop modal for the current avatar (prefers lossless original file if selected this session)
  const handleCropCurrentAvatar = () => {
    setAvatarError(null);
    if (originalSelectedFileRef.current) {
      revokeCropObjectUrl();
      const objectUrl = URL.createObjectURL(originalSelectedFileRef.current);
      cropObjectUrlRef.current = objectUrl;
      setCropSourceUrl(objectUrl);
      setCropModalOpen(true);
      return;
    }
    if (photoURL) {
      setCropSourceUrl(photoURL);
      setCropModalOpen(true);
    }
  };

  const handleCloseCropModal = () => {
    setCropModalOpen(false);
    setCropSourceUrl(null);
    revokeCropObjectUrl();
  };

  // Upload finalized 512x512 cropped avatar file
  const handleAvatarUpload = async (file: File) => {
    setAvatarError(null);
    lastAvatarFileRef.current = file;

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError(ps.avatar.invalidType);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setAvatarError(ps.avatar.tooLarge);
      return;
    }

    setUploadingAvatar(true);
    setAvatarProgress(5);

    try {
      const uploaded = await uploadAccountAvatar(file, (percent) => {
        setAvatarProgress(percent);
      });

      // Remove any previous unsaved temporary upload in this editing session
      if (
        photoURL &&
        photoURL !== persistedPhotoURL &&
        pendingUploadedAvatarsRef.current.has(photoURL)
      ) {
        pendingUploadedAvatarsRef.current.delete(photoURL);
        void deleteAccountAvatar(photoURL);
      }

      pendingUploadedAvatarsRef.current.add(uploaded.url);
      setPhotoURL(uploaded.url);
      setSaveState('dirty');
      showToast(ps.avatar.uploadedReadyToast, 'success');
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : ps.avatar.uploadFailed;
      setAvatarError(message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleConfirmCrop = (croppedFile: File) => {
    handleCloseCropModal();
    void handleAvatarUpload(croppedFile);
  };

  const handleRetryAvatarUpload = () => {
    if (lastAvatarFileRef.current && !uploadingAvatar) {
      void handleAvatarUpload(lastAvatarFileRef.current);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarError(null);
    originalSelectedFileRef.current = null;
    if (
      photoURL &&
      photoURL !== persistedPhotoURL &&
      pendingUploadedAvatarsRef.current.has(photoURL)
    ) {
      pendingUploadedAvatarsRef.current.delete(photoURL);
      void deleteAccountAvatar(photoURL);
    }
    setPhotoURL('');
    setSaveState('dirty');
  };

  const handleRestoreGoogleAvatar = () => {
    if (!user?.photoURL) return;
    setAvatarError(null);
    originalSelectedFileRef.current = null;
    if (
      photoURL &&
      photoURL !== persistedPhotoURL &&
      pendingUploadedAvatarsRef.current.has(photoURL)
    ) {
      pendingUploadedAvatarsRef.current.delete(photoURL);
      void deleteAccountAvatar(photoURL);
    }
    setPhotoURL(user.photoURL);
    setSaveState('dirty');
  };

  // Cancel all unsaved edits
  const handleCancelChanges = () => {
    if (!profile) return;
    cleanupPendingUploads();
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setPreferredPlatform(profile.preferredPlatform);
    setPreferredLanguage(profile.preferredLanguage);
    setPhone(privateContact?.phone ?? '');
    setOrganization(privateContact?.organization ?? '');
    setPhotoURL(profile.photoURL ?? '');
    setFieldErrors({});
    setAvatarError(null);
    setSaveBannerError(null);
    setSaveState('idle');
  };

  // Save changes to Firestore and apply language preference on Save
  const executeSaveProfile = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    if (saveState === 'saving' || uploadingAvatar) return false;

    if (!hasChanges) {
      showToast(t.login.noChanges, 'info');
      return true;
    }

    const payload = {
      displayName,
      preferredPlatform,
      preferredLanguage,
      phone,
      organization,
      bio,
      photoURL,
    };

    const errors = validateProfileUpdateInput(payload, lang);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSaveState('error');
      setSaveBannerError(t.login.saveError);

      // Jump to the section containing the first invalid field
      if (errors.displayName || errors.bio) {
        setActiveSection('personal');
      } else if (errors.phone || errors.organization) {
        setActiveSection('privacy');
      }
      return false;
    }

    setFieldErrors({});
    setSaveBannerError(null);
    setSaveState('saving');

    const previousSavedPhoto = profile.photoURL ?? '';

    try {
      const { bundle, changed } = await updateUserAccountProfile(
        user,
        profile,
        privateContact,
        payload
      );

      applyAccountBundle(bundle);

      const newSavedPhoto = bundle.profile?.photoURL ?? '';
      // Remove any temporary uploads that were NOT the final saved avatar
      cleanupPendingUploads();
      // If the user replaced or removed a previously saved managed avatar, delete it on server
      if (
        previousSavedPhoto &&
        previousSavedPhoto !== newSavedPhoto &&
        isManagedAvatarPath(previousSavedPhoto)
      ) {
        void deleteAccountAvatar(previousSavedPhoto);
      }

      // Apply preferred language site-wide on Save Changes (per user confirmation)
      if (bundle.profile?.preferredLanguage) {
        setLang(bundle.profile.preferredLanguage);
      }

      setSaveState('saved');
      showToast(
        changed ? t.login.savedToast : t.login.noChanges,
        changed ? 'success' : 'info'
      );
      return true;
    } catch {
      setSaveState('error');
      setSaveBannerError(t.login.saveError);
      showToast(t.login.saveError, 'info');
      return false;
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void executeSaveProfile();
  };

  // Guarded navigation & sign-out helpers
  const requestNavigate = (to: string) => {
    if (hasChanges) {
      setPendingAction({ type: 'navigate', to });
      return;
    }
    navigate(to);
  };

  const requestSignOut = () => {
    if (hasChanges) {
      setPendingAction({ type: 'signout' });
      return;
    }
    setSignOutDialogOpen(true);
  };

  const handleDiscardAndContinue = () => {
    const action = pendingAction;
    setPendingAction(null);
    handleCancelChanges();
    if (action?.type === 'navigate') {
      navigate(action.to);
    } else if (action?.type === 'signout') {
      setSignOutDialogOpen(true);
    }
  };

  const handleSaveAndContinue = async () => {
    const action = pendingAction;
    const ok = await executeSaveProfile();
    if (!ok) {
      setPendingAction(null);
      return;
    }
    setPendingAction(null);
    if (action?.type === 'navigate') {
      navigate(action.to);
    } else if (action?.type === 'signout') {
      setSignOutDialogOpen(true);
    }
  };

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    try {
      cleanupPendingUploads();
      await signOutUser();
      setSignOutDialogOpen(false);
      showToast(t.login.signedOutToast, 'info');
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  // Real Google Re-authentication
  const handleReauthenticate = async () => {
    if (!user || reauthBusy) return;
    setReauthError(null);
    setReauthBusy(true);
    try {
      await reauthenticateGoogleAccount(user);
      await refreshAccount();
      showToast(ps.securityFields.reauthSuccessToast, 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setReauthError(ps.securityFields.reauthCancelled);
      } else {
        setReauthError(ps.securityFields.reauthFailed);
      }
    } finally {
      setReauthBusy(false);
    }
  };

  // --- LOADING STATE ---
  if (!authReady || (user && profileLoading) || !user || !profile) {
    return (
      <div className="mx-auto max-w-md py-16">
        <StudioPanel className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <Loader2
            className="h-5 w-5 animate-spin text-[color:var(--bronze)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[color:var(--mut)]">{t.login.loadingAccount}</p>
        </StudioPanel>
      </div>
    );
  }

  const emailDisplay = privateContact?.email || user.email || '';
  const mergedErrors: ValidationErrors = {
    ...fieldErrors,
    ...(saveState === 'error' ? liveValidationErrors : {}),
  };

  const appearanceOptions: {
    id: ThemePreference;
    label: string;
    icon: typeof Sun;
  }[] = [
    {
      id: 'light',
      label: ps.preferencesFields.lightLabel,
      icon: Sun,
    },
    {
      id: 'dark',
      label: ps.preferencesFields.darkLabel,
      icon: Moon,
    },
    {
      id: 'system',
      label: ps.preferencesFields.systemLabel,
      icon: Monitor,
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* 1. Minimal Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-[color:var(--mut)]"
      >
        <button
          type="button"
          onClick={() => requestNavigate('/')}
          className="font-medium transition hover:text-[color:var(--tx)] cursor-pointer"
        >
          {ps.breadcrumbStore}
        </button>
        <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
        <span className="font-semibold text-[color:var(--tx)]">
          {ps.breadcrumbAccount}
        </span>
      </nav>

      {/* 2. Premium 3D Glass Profile Hero */}
      <ProfileHero3D
        displayName={displayName.trim() || profile.displayName}
        username={profile.username}
        email={emailDisplay}
        memberSinceText={memberSinceText}
        isAdmin={isAdmin}
        emailVerified={user.emailVerified}
        photoURL={photoURL}
        googlePhotoURL={user.photoURL ?? ''}
        photoChangedPendingSave={photoChangedPendingSave}
        uploadingAvatar={uploadingAvatar}
        uploadProgress={avatarProgress}
        uploadError={avatarError}
        canRetryUpload={Boolean(lastAvatarFileRef.current)}
        onSelectAvatarFile={handleSelectAvatarFile}
        onCropCurrentAvatar={handleCropCurrentAvatar}
        onRetryAvatarUpload={handleRetryAvatarUpload}
        onRemoveAvatar={handleRemoveAvatar}
        onRestoreGoogleAvatar={handleRestoreGoogleAvatar}
        onNavigateManage={() => requestNavigate('/manage')}
        onNavigateStore={() => requestNavigate('/')}
        onRequestSignOut={requestSignOut}
      />

      {/* Mobile / Tablet Section Switcher */}
      <AccountMobileNav
        activeSection={activeSection}
        dirtySections={dirtySections}
        onSelectSection={setActiveSection}
      />

      {/* Compact Account Overview for Tablet / Narrow Desktop (< xl) */}
      <AccountOverviewPanel
        compact
        isAdmin={isAdmin}
        memberSinceText={memberSinceText}
        preferredLanguage={preferredLanguage}
        preferredPlatform={preferredPlatform}
        emailVerified={user.emailVerified}
        hasAvatar={Boolean(photoURL.trim())}
        hasBio={Boolean(bio.trim())}
        hasPhone={Boolean(phone.trim())}
        hasOrganization={Boolean(organization.trim())}
      />

      {/* 3, 4, 5. Responsive 3-Column Spatial Workspace with generous right-column breathing room */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[236px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_316px]">
        {/* Left: Account Settings Sidebar (Desktop) */}
        <aside className="hidden lg:block">
          <AccountSidebar
            activeSection={activeSection}
            dirtySections={dirtySections}
            onSelectSection={setActiveSection}
            onRequestSignOut={requestSignOut}
          />
        </aside>

        {/* Center: Main Account Workspace + Floating Save Action Dock */}
        <div className="min-w-0">
          <form onSubmit={handleFormSubmit} noValidate>
            <StudioPanel className="p-6 sm:p-8">
              {saveBannerError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{saveBannerError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {activeSection === 'personal' && (
                  <motion.section
                    key="personal"
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITION.management}
                    className="space-y-6"
                  >
                    <header className="border-b border-[color:var(--line)] pb-4">
                      <h2 className="text-lg font-bold text-[color:var(--tx)]">
                        {ps.sections.personal.title}
                      </h2>
                    </header>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <ClayInput
                        label={t.login.fullName}
                        type="text"
                        value={displayName}
                        onChange={(e) => {
                          setDisplayName(e.target.value);
                          if (fieldErrors.displayName) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              displayName: undefined,
                            }));
                          }
                        }}
                        maxLength={ACCOUNT_CONSTRAINTS.DISPLAY_NAME_MAX}
                        error={mergedErrors.displayName}
                        required
                      />

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="account-username-readonly"
                            className="text-xs font-semibold text-[color:var(--tx)]"
                          >
                            {t.login.username}
                          </label>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[color:var(--mut)]">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>{ps.personalFields.usernameReadOnlyBadge}</span>
                          </span>
                        </div>
                        <input
                          id="account-username-readonly"
                          type="text"
                          value={`@${profile.username}`}
                          readOnly
                          disabled
                          title={ps.personalFields.usernameFixedHint}
                          className="glass-input min-h-[44px] w-full cursor-not-allowed px-3.5 py-2 text-sm font-medium text-[color:var(--mut)] opacity-75"
                        />
                      </div>
                    </div>

                    <div>
                      <ClayTextarea
                        label={t.login.bio}
                        rows={4}
                        placeholder={t.login.bioPlaceholder}
                        value={bio}
                        onChange={(e) => {
                          setBio(e.target.value);
                          if (fieldErrors.bio) {
                            setFieldErrors((prev) => ({ ...prev, bio: undefined }));
                          }
                        }}
                        maxLength={ACCOUNT_CONSTRAINTS.BIO_MAX}
                        error={mergedErrors.bio}
                      />
                      <div className="mt-1.5 flex items-center justify-end text-[11px] tabular-nums text-[color:var(--mut)]">
                        <span
                          className={
                            bio.trim().length >= ACCOUNT_CONSTRAINTS.BIO_MAX
                              ? 'font-medium text-[color:var(--bronze)]'
                              : ''
                          }
                        >
                          {bio.trim().length}/{ACCOUNT_CONSTRAINTS.BIO_MAX}
                        </span>
                      </div>
                    </div>
                  </motion.section>
                )}

                {activeSection === 'preferences' && (
                  <motion.section
                    key="preferences"
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITION.management}
                    className="space-y-7"
                  >
                    <header className="border-b border-[color:var(--line)] pb-4">
                      <h2 className="text-lg font-bold text-[color:var(--tx)]">
                        {ps.sections.preferences.title}
                      </h2>
                    </header>

                    {/* Preferred Operating System */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-[color:var(--tx)]">
                        {ps.preferencesFields.osTitle}
                      </h3>

                      <div
                        role="radiogroup"
                        aria-label={ps.preferencesFields.osTitle}
                        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
                      >
                        {PREFERRED_PLATFORMS.map((platform) => {
                          const active = preferredPlatform === platform;
                          return (
                            <button
                              key={platform}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setPreferredPlatform(platform)}
                              className={`group relative flex flex-col items-start gap-2.5 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[color:var(--bronze)] bg-[color:var(--surface)] shadow-sm'
                                  : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:border-[color:var(--bronze)]/45 hover:bg-[color:var(--surface)]'
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span
                                  className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                                    active
                                      ? 'border-[color:var(--bronze)]/40 bg-[color:var(--bronze)]/12 text-[color:var(--bronze)]'
                                      : 'border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--mut)] group-hover:text-[color:var(--tx)]'
                                  }`}
                                >
                                  {platform === 'all' ? (
                                    <Globe className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <PlatformVectorIcon
                                      platform={platform}
                                      className="h-4 w-4"
                                    />
                                  )}
                                </span>

                                {active && (
                                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[color:var(--bronze)] text-[color:var(--ivory)]">
                                    <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                                  </span>
                                )}
                              </div>

                              <p className="truncate text-xs font-semibold text-[color:var(--tx)]">
                                {platform === 'all'
                                  ? t.login.platformAll
                                  : platform}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Preferred Language */}
                    <div className="space-y-3 border-t border-[color:var(--line)] pt-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-semibold text-[color:var(--tx)]">
                          {ps.preferencesFields.languageTitle}
                        </h3>
                        <span className="text-[11px] text-[color:var(--mut)]">
                          {ps.preferencesFields.languageHint}
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-label={ps.preferencesFields.languageTitle}
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                      >
                        {(
                          [
                            { code: 'km' as const, name: 'ភាសាខ្មែរ', tag: 'KH' },
                            { code: 'en' as const, name: 'English', tag: 'EN' },
                          ] as const
                        ).map((item) => {
                          const active = preferredLanguage === item.code;
                          return (
                            <button
                              key={item.code}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setPreferredLanguage(item.code)}
                              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[color:var(--bronze)] bg-[color:var(--surface)] shadow-sm'
                                  : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:border-[color:var(--bronze)]/45 hover:bg-[color:var(--surface)]'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-[11px] font-bold ${
                                    active
                                      ? 'border-[color:var(--bronze)]/45 bg-[color:var(--bronze)]/12 text-[color:var(--bronze)]'
                                      : 'border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--mut)]'
                                  }`}
                                >
                                  {item.tag}
                                </span>
                                <p className="text-sm font-semibold text-[color:var(--tx)]">
                                  {item.name}
                                </p>
                              </div>

                              {active && (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--bronze)] text-[color:var(--ivory)]">
                                  <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Appearance Mode (Light / Dark / System Default) */}
                    <div className="space-y-3 border-t border-[color:var(--line)] pt-6">
                      <h3 className="text-xs font-semibold text-[color:var(--tx)]">
                        {ps.preferencesFields.appearanceTitle}
                      </h3>

                      <div
                        role="radiogroup"
                        aria-label={ps.preferencesFields.appearanceTitle}
                        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                      >
                        {appearanceOptions.map(({ id, label, icon: Icon }) => {
                          const active = themePreference === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setThemePreference(id)}
                              className={`flex flex-col overflow-hidden rounded-2xl border p-3 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[color:var(--bronze)] bg-[color:var(--surface)] shadow-sm'
                                  : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:border-[color:var(--bronze)]/45 hover:bg-[color:var(--surface)]'
                              }`}
                            >
                              {/* Mini glass theme preview frame */}
                              <div
                                aria-hidden="true"
                                className="relative mb-3 h-14 w-full overflow-hidden rounded-xl border border-[color:var(--line)]"
                              >
                                {id === 'light' && (
                                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FBF8F3] via-[#F2ECE0] to-[#E9DFCE] p-2">
                                    <div className="flex items-center gap-1">
                                      <span className="h-1.5 w-1.5 rounded-full bg-[#1A1815]/30" />
                                      <span className="h-1.5 w-1.5 rounded-full bg-[#1A1815]/20" />
                                    </div>
                                    <div className="flex items-center gap-2 rounded-lg bg-white/85 px-2 py-1 shadow-xs">
                                      <span className="h-2.5 w-2.5 rounded bg-[#1A1815]" />
                                      <span className="h-1.5 w-10 rounded-full bg-[#1A1815]/25" />
                                    </div>
                                  </div>
                                )}

                                {id === 'dark' && (
                                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#090A14] via-[#13152A] to-[#1D1730] p-2">
                                    <div className="flex items-center gap-1">
                                      <span className="h-1.5 w-1.5 rounded-full bg-[#E9DFC8]/45" />
                                      <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                                    </div>
                                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-2 py-1">
                                      <span className="h-2.5 w-2.5 rounded bg-[#E9DFC8]" />
                                      <span className="h-1.5 w-10 rounded-full bg-white/30" />
                                    </div>
                                  </div>
                                )}

                                {id === 'system' && (
                                  <div className="grid h-full w-full grid-cols-2">
                                    <div className="flex flex-col justify-between bg-gradient-to-br from-[#FBF8F3] to-[#EBE3D4] p-2">
                                      <span className="h-1.5 w-5 rounded-full bg-[#1A1815]/20" />
                                      <div className="h-4 rounded bg-white/85" />
                                    </div>
                                    <div className="flex flex-col justify-between bg-gradient-to-br from-[#0B0C16] to-[#1C1830] p-2">
                                      <span className="h-1.5 w-5 rounded-full bg-white/25" />
                                      <div className="h-4 rounded border border-white/10 bg-white/10" />
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <Icon
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      active
                                        ? 'text-[color:var(--bronze)]'
                                        : 'text-[color:var(--mut)]'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="truncate text-xs font-semibold text-[color:var(--tx)]">
                                    {label}
                                  </span>
                                  {id === 'system' && active && (
                                    <span className="text-[11px] text-[color:var(--mut)]">
                                      ·{' '}
                                      {theme === 'dark'
                                        ? ps.preferencesFields.systemCurrentDark
                                        : ps.preferencesFields.systemCurrentLight}
                                    </span>
                                  )}
                                </div>
                                {active && (
                                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[color:var(--bronze)] text-[color:var(--ivory)]">
                                    <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.section>
                )}

                {activeSection === 'security' && (
                  <motion.section
                    key="security"
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITION.management}
                    className="space-y-6"
                  >
                    <header className="border-b border-[color:var(--line)] pb-4">
                      <h2 className="text-lg font-bold text-[color:var(--tx)]">
                        {ps.sections.security.title}
                      </h2>
                    </header>

                    {/* Clean Identity & Provider Details */}
                    <dl className="divide-y divide-[color:var(--line)] rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-5">
                      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <dt className="flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
                          <Mail className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
                          <span>{ps.securityFields.emailLabel}</span>
                        </dt>
                        <dd className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[color:var(--tx)]">
                          <span>{emailDisplay}</span>
                          {user.emailVerified && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{ps.securityFields.verifiedStatus}</span>
                            </span>
                          )}
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <dt className="flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
                          <KeyRound className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
                          <span>{ps.securityFields.providerLabel}</span>
                        </dt>
                        <dd className="flex items-center gap-2 text-xs font-semibold text-[color:var(--tx)]">
                          <GoogleBrandMark />
                          <span>{ps.securityFields.providerGoogle}</span>
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <dt className="flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
                          <Calendar className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
                          <span>{ps.securityFields.memberSinceLabel}</span>
                        </dt>
                        <dd className="text-xs font-semibold tabular-nums text-[color:var(--tx)]">
                          {memberSinceText}
                        </dd>
                      </div>

                      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <dt className="flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
                          <UserCheck className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
                          <span>{ps.securityFields.handleLabel}</span>
                        </dt>
                        <dd className="text-xs font-semibold text-[color:var(--tx)]">
                          @{profile.username}
                        </dd>
                      </div>
                    </dl>

                    {/* Real Re-authenticate with Google Action */}
                    <div className="studio-well flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold text-[color:var(--tx)]">
                          {ps.securityFields.reauthTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-[color:var(--mut)]">
                          {ps.securityFields.reauthBody}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={reauthBusy}
                        onClick={handleReauthenticate}
                        className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] px-4 py-2 text-xs font-semibold text-[color:var(--tx)] shadow-xs transition hover:border-[color:var(--bronze)]/55 disabled:opacity-50 cursor-pointer"
                      >
                        {reauthBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {reauthBusy
                            ? ps.securityFields.reauthenticating
                            : ps.securityFields.reauthBtn}
                        </span>
                      </button>
                    </div>

                    {reauthError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{reauthError}</span>
                      </div>
                    )}

                    {/* Concise Google-managed password & 2FA notice */}
                    <div className="flex items-center gap-2.5 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-4 py-3 text-xs text-[color:var(--mut)]">
                      <Info
                        className="h-4 w-4 shrink-0 text-[color:var(--bronze)]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[color:var(--tx)]">
                          {ps.securityFields.googleManagedTitle}:
                        </strong>{' '}
                        {ps.securityFields.googleManagedBody}
                      </span>
                    </div>
                  </motion.section>
                )}

                {activeSection === 'privacy' && (
                  <motion.section
                    key="privacy"
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITION.management}
                    className="space-y-6"
                  >
                    <header className="border-b border-[color:var(--line)] pb-4">
                      <h2 className="text-lg font-bold text-[color:var(--tx)]">
                        {ps.sections.privacy.title}
                      </h2>
                    </header>

                    {/* Concise Privacy Notice */}
                    <div className="studio-well flex items-center gap-3 rounded-xl px-4 py-3 text-xs text-[color:var(--mut)]">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[color:var(--bronze)]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[color:var(--tx)]">
                          {ps.privacyFields.guaranteeTitle}:
                        </strong>{' '}
                        {ps.privacyFields.guaranteeBody}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <ClayInput
                        label={t.login.phone}
                        type="tel"
                        placeholder={t.login.phonePlaceholder}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              phone: undefined,
                            }));
                          }
                        }}
                        maxLength={ACCOUNT_CONSTRAINTS.PHONE_MAX}
                        error={mergedErrors.phone}
                      />

                      <ClayInput
                        label={t.login.organization}
                        type="text"
                        placeholder={t.login.organizationPlaceholder}
                        value={organization}
                        onChange={(e) => {
                          setOrganization(e.target.value);
                          if (fieldErrors.organization) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              organization: undefined,
                            }));
                          }
                        }}
                        maxLength={ACCOUNT_CONSTRAINTS.ORG_MAX}
                        error={mergedErrors.organization}
                      />
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </StudioPanel>

            {/* 6. Floating Save Action Bar */}
            <AccountActionDock
              saveState={saveState}
              hasChanges={hasChanges}
              avatarUploading={uploadingAvatar}
              hasValidationErrors={hasValidationErrors}
              onCancelChanges={handleCancelChanges}
              onSaveChanges={() => {
                void executeSaveProfile();
              }}
            />
          </form>
        </div>

        {/* Right: Account Overview Panel (Desktop >= xl) */}
        <aside className="hidden xl:block">
          <AccountOverviewPanel
            isAdmin={isAdmin}
            memberSinceText={memberSinceText}
            preferredLanguage={preferredLanguage}
            preferredPlatform={preferredPlatform}
            emailVerified={user.emailVerified}
            hasAvatar={Boolean(photoURL.trim())}
            hasBio={Boolean(bio.trim())}
            hasPhone={Boolean(phone.trim())}
            hasOrganization={Boolean(organization.trim())}
          />
        </aside>
      </div>

      {/* Modals */}
      <AccountUnsavedDialog
        open={pendingAction !== null}
        saving={saveState === 'saving'}
        onStay={() => setPendingAction(null)}
        onSaveAndContinue={() => {
          void handleSaveAndContinue();
        }}
        onDiscardAndContinue={handleDiscardAndContinue}
      />

      <SignOutConfirmDialog
        open={signOutDialogOpen}
        signingOut={signingOut}
        onCancel={() => setSignOutDialogOpen(false)}
        onConfirm={() => {
          void handleConfirmSignOut();
        }}
      />

      <AvatarCropModal
        open={cropModalOpen}
        imageSrc={cropSourceUrl}
        onSelectNewFile={handleSelectAvatarFile}
        onCancel={handleCloseCropModal}
        onConfirm={handleConfirmCrop}
      />
    </div>
  );
}
