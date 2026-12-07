import {
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Calendar,
  Camera,
  LayoutGrid,
  Loader2,
  LogOut,
  Mail,
  RotateCcw,
  Shield,
  Trash2,
} from 'lucide-react';
import { StudioPanel } from '../studio/StudioGlass';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

interface ProfileHero3DProps {
  displayName: string;
  username: string;
  email: string;
  memberSinceText: string;
  isAdmin: boolean;
  emailVerified: boolean;
  photoURL: string;
  googlePhotoURL: string;
  photoChangedPendingSave: boolean;
  uploadingAvatar: boolean;
  uploadProgress: number;
  uploadError: string | null;
  canRetryUpload: boolean;
  onSelectAvatarFile: (file: File) => void;
  onCropCurrentAvatar: () => void;
  onRetryAvatarUpload: () => void;
  onRemoveAvatar: () => void;
  onRestoreGoogleAvatar: () => void;
  onNavigateManage: () => void;
  onNavigateStore: () => void;
  onRequestSignOut: () => void;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'V').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileHero3D({
  displayName,
  username,
  email,
  memberSinceText,
  isAdmin,
  emailVerified,
  photoURL,
  googlePhotoURL,
  photoChangedPendingSave,
  uploadingAvatar,
  uploadProgress,
  uploadError,
  canRetryUpload,
  onSelectAvatarFile,
  onCropCurrentAvatar,
  onRetryAvatarUpload,
  onRemoveAvatar,
  onRestoreGoogleAvatar,
  onNavigateManage,
  onNavigateStore,
  onRequestSignOut,
}: ProfileHero3DProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const ps = t.personalSpace;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 6;
    const rx = (0.5 - py) * 6;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      onSelectAvatarFile(file);
    }
  };

  const showRestoreGoogle =
    Boolean(googlePhotoURL) && photoURL !== googlePhotoURL && !uploadingAvatar;

  return (
    <StudioPanel elevated className="overflow-hidden p-5 sm:p-7">
      {/* Subtle architectural champagne-violet top ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-12 h-48 w-72 rounded-full opacity-35 blur-3xl studio-cosmic-halo"
      />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: 3D Metallic Glass Avatar + Real User Identity */}
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
          {/* 3D Spatial Circular Avatar Stage */}
          <div className="relative flex shrink-0 flex-col items-center">
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="group relative flex h-[132px] w-[132px] items-center justify-center"
              style={{ perspective: '760px' }}
            >
              {/* Soft grounded cosmic halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 rounded-full studio-cosmic-halo opacity-60 transition-opacity duration-300 group-hover:opacity-80"
              />

              {/* Static architectural hairline ring (no continuous spin in Personal Space) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 140 140"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="avatarOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--bronze)" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="var(--bronze)" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="var(--bronze)" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                <circle
                  cx="70"
                  cy="70"
                  r="66"
                  fill="none"
                  stroke="url(#avatarOrbitGrad)"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
                <circle cx="70" cy="4" r="2" fill="var(--bronze)" opacity="0.65" />
              </svg>

              {/* Grounded Metallic Glass Frame with subtle intentional pointer tilt */}
              <div
                className="relative h-[108px] w-[108px] rounded-full p-[3.5px] transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
                  background:
                    'linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(214,186,142,0.44) 48%, rgba(146,117,190,0.28) 100%)',
                  boxShadow:
                    'var(--shadow-md), inset 0 1px 1px rgba(255, 255, 255, 0.78)',
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full border border-[color:var(--line)] bg-[color:var(--surface)]">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={displayName || username || 'Profile photo'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2A2622] to-[#141210] text-2xl font-bold tracking-tight text-[#FAF7F0] dark:from-[#E9DFC8] dark:to-[#C8B899] dark:text-[#11121A]">
                      {getInitials(displayName, email)}
                    </div>
                  )}

                  {/* Subtle specular sheen that follows pointer (never washes out photo colors) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200"
                    style={{
                      opacity: tilt.active ? 0.38 : 0.14,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 60%)`,
                    }}
                  />

                  {/* Upload progress veil */}
                  {uploadingAvatar && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/62 text-white backdrop-blur-[2px]"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span className="text-[11px] font-semibold tabular-nums">
                        {uploadProgress}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Floating corner camera button: opens Crop/Change modal when photo exists, or picks new file */}
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => {
                    if (photoURL) {
                      onCropCurrentAvatar();
                    } else {
                      fileInputRef.current?.click();
                    }
                  }}
                  title={photoURL ? ps.avatar.cropTitle : ps.avatar.changePhoto}
                  aria-label={photoURL ? ps.avatar.cropTitle : ps.avatar.changePhoto}
                  className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--tx)] shadow-xs backdrop-blur-md transition hover:scale-[1.03] hover:border-[color:var(--bronze)] hover:text-[color:var(--bronze)] disabled:opacity-50 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label={ps.avatar.changePhoto}
            />
          </div>

          {/* Identity Details + Avatar Action Controls */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 sm:justify-start">
              <h1 className="name-shimmer truncate text-2xl font-bold leading-tight sm:text-[26px]">
                {displayName || username}
              </h1>

              {/* Single clean metallic role indicator (no pill soup) */}
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
                  isAdmin
                    ? 'border-[color:var(--bronze)]/40 bg-[color:var(--bronze)]/10 text-[color:var(--bronze)]'
                    : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)]'
                }`}
              >
                <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isAdmin ? ps.roleAdmin : ps.roleMember}</span>
              </span>

              {emailVerified && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{ps.verifiedAccount}</span>
                </span>
              )}
            </div>

            {/* Clean metadata line */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-xs text-[color:var(--mut)] sm:justify-start">
              <span className="font-semibold text-[color:var(--tx)]">@{username}</span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <Mail className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                <span className="truncate">{email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                <span>{memberSinceText}</span>
              </span>
            </div>

            {/* Subtle secondary avatar actions (camera icon on avatar handles change & crop) */}
            {(uploadingAvatar || photoURL || showRestoreGoogle || photoChangedPendingSave) && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {uploadingAvatar && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[color:var(--bronze)] tabular-nums">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>
                      {ps.avatar.uploading} {uploadProgress}%
                    </span>
                  </span>
                )}

                {photoURL && !uploadingAvatar && (
                  <button
                    type="button"
                    onClick={onRemoveAvatar}
                    className="inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[color:var(--mut)] transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ps.avatar.removePhoto}</span>
                  </button>
                )}

                {showRestoreGoogle && (
                  <button
                    type="button"
                    onClick={onRestoreGoogleAvatar}
                    className="inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>{ps.avatar.useGooglePhoto}</span>
                  </button>
                )}

                {photoChangedPendingSave && !uploadError && !uploadingAvatar && (
                  <span className="text-[11px] font-medium text-[color:var(--bronze)]">
                    · {ps.avatar.pendingSaveHint}
                  </span>
                )}
              </div>
            )}

            {uploadError && (
              <div
                role="alert"
                className="mt-2.5 inline-flex flex-wrap items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3 py-1.5 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{uploadError}</span>
                {canRetryUpload && (
                  <button
                    type="button"
                    onClick={onRetryAvatarUpload}
                    className="font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer"
                  >
                    {ps.avatar.retryUpload}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Single-Primary Action Hierarchy */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-[color:var(--line)] pt-4 lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={onNavigateManage}
                className="studio-btn-champagne inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer"
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{ps.manageAppsBtn}</span>
              </button>

              <button
                type="button"
                onClick={onNavigateStore}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] cursor-pointer"
              >
                <span>{ps.exploreStoreBtn}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onNavigateStore}
              className="studio-btn-champagne inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer"
            >
              <span>{ps.exploreStoreBtn}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}

          <span
            aria-hidden="true"
            className="mx-1 hidden h-4 w-px bg-[color:var(--line)] sm:inline-block"
          />

          <button
            type="button"
            onClick={onRequestSignOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-medium text-[color:var(--mut)] transition hover:bg-rose-500/8 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{ps.signOutBtn}</span>
          </button>
        </div>
      </div>
    </StudioPanel>
  );
}
