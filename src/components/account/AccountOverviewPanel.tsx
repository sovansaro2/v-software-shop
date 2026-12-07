import {
  BadgeCheck,
  Calendar,
  Check,
  Globe,
  Monitor,
  Shield,
} from 'lucide-react';
import { StudioPanel, PlatformVectorIcon } from '../studio/StudioGlass';
import { useLanguageStore, type AppLanguage } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import type { PreferredPlatform } from '../../lib/accountValidation';

interface AccountOverviewPanelProps {
  isAdmin: boolean;
  memberSinceText: string;
  preferredLanguage: AppLanguage;
  preferredPlatform: PreferredPlatform;
  emailVerified: boolean;
  hasAvatar: boolean;
  hasBio: boolean;
  hasPhone: boolean;
  hasOrganization: boolean;
  compact?: boolean;
}

export function AccountOverviewPanel({
  isAdmin,
  memberSinceText,
  preferredLanguage,
  preferredPlatform,
  emailVerified,
  hasAvatar,
  hasBio,
  hasPhone,
  hasOrganization,
  compact = false,
}: AccountOverviewPanelProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const ps = t.personalSpace;

  const platformDisplay =
    preferredPlatform === 'all' ? t.login.platformAll : preferredPlatform;
  const languageDisplay = preferredLanguage === 'km' ? 'ភាសាខ្មែរ' : 'English';

  const optionalItems = [
    { key: 'avatar', label: ps.overview.itemAvatar, filled: hasAvatar },
    { key: 'bio', label: ps.overview.itemBio, filled: hasBio },
    { key: 'phone', label: ps.overview.itemPhone, filled: hasPhone },
    { key: 'org', label: ps.overview.itemOrg, filled: hasOrganization },
  ];
  const filledOptionalCount = optionalItems.filter((item) => item.filled).length;

  if (compact) {
    return (
      <StudioPanel className="p-5 xl:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[color:var(--mut)]">
            {ps.overview.title}
          </h2>
          <span className="text-[11px] font-medium tabular-nums text-[color:var(--mut)]">
            {ps.overview.optionalInfoLabel} · {filledOptionalCount}/4
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="studio-well rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-[color:var(--mut)]">
              {ps.overview.roleLabel}
            </p>
            <p className="mt-1 text-xs font-semibold text-[color:var(--tx)]">
              {isAdmin ? ps.roleAdmin : ps.roleMember}
            </p>
          </div>
          <div className="studio-well rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-[color:var(--mut)]">
              {ps.overview.memberSinceLabel}
            </p>
            <p className="mt-1 truncate text-xs font-semibold tabular-nums text-[color:var(--tx)]">
              {memberSinceText}
            </p>
          </div>
          <div className="studio-well rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-[color:var(--mut)]">
              {ps.overview.languageLabel}
            </p>
            <p className="mt-1 text-xs font-semibold text-[color:var(--tx)]">
              {languageDisplay}
            </p>
          </div>
          <div className="studio-well rounded-xl px-3.5 py-2.5">
            <p className="text-[11px] text-[color:var(--mut)]">
              {ps.overview.platformLabel}
            </p>
            <p className="mt-1 text-xs font-semibold text-[color:var(--tx)]">
              {platformDisplay}
            </p>
          </div>
        </div>
      </StudioPanel>
    );
  }

  return (
    <div className="sticky top-16 space-y-5">
      <StudioPanel className="p-6">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[color:var(--mut)]">
          {ps.overview.title}
        </h2>

        <dl className="mt-5 divide-y divide-[color:var(--line)] text-xs">
          <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
            <dt className="flex items-center gap-2.5 text-[color:var(--mut)]">
              <Shield className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              <span>{ps.overview.roleLabel}</span>
            </dt>
            <dd
              className={`font-semibold ${
                isAdmin ? 'text-[color:var(--bronze)]' : 'text-[color:var(--tx)]'
              }`}
            >
              {isAdmin ? ps.roleAdmin : ps.roleMember}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <dt className="flex items-center gap-2.5 text-[color:var(--mut)]">
              <Calendar className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              <span>{ps.overview.memberSinceLabel}</span>
            </dt>
            <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
              {memberSinceText}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <dt className="flex items-center gap-2.5 text-[color:var(--mut)]">
              <Globe className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              <span>{ps.overview.languageLabel}</span>
            </dt>
            <dd className="font-semibold text-[color:var(--tx)]">
              {languageDisplay}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <dt className="flex items-center gap-2.5 text-[color:var(--mut)]">
              {preferredPlatform === 'all' ? (
                <Monitor className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              ) : (
                <PlatformVectorIcon
                  platform={preferredPlatform}
                  className="h-3.5 w-3.5 text-[color:var(--bronze)]"
                />
              )}
              <span>{ps.overview.platformLabel}</span>
            </dt>
            <dd className="font-semibold text-[color:var(--tx)]">
              {platformDisplay}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5 last:pb-0">
            <dt className="flex items-center gap-2.5 text-[color:var(--mut)]">
              <BadgeCheck className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              <span>{ps.overview.verificationLabel}</span>
            </dt>
            <dd
              className={`font-semibold ${
                emailVerified
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[color:var(--mut)]'
              }`}
            >
              {emailVerified ? ps.overview.verifiedShort : ps.overview.standardShort}
            </dd>
          </div>
        </dl>
      </StudioPanel>

      {/* Clean Core vs Optional Profile Summary */}
      <StudioPanel className="p-6">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[color:var(--mut)]">
          {ps.overview.summaryTitle}
        </h3>

        <div className="mt-5 space-y-4">
          <div className="studio-well flex items-center justify-between rounded-xl px-3.5 py-3">
            <span className="text-xs font-medium text-[color:var(--tx)]">
              {ps.overview.coreInfoLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>{ps.overview.coreComplete}</span>
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[color:var(--mut)]">
                {ps.overview.optionalInfoLabel}
              </span>
              <span className="text-[11px] font-semibold tabular-nums text-[color:var(--tx)]">
                {filledOptionalCount}/4
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {optionalItems.map((item) => (
                <div
                  key={item.key}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    item.filled
                      ? 'border-[color:var(--bronze)]/40 bg-[color:var(--surface)] text-[color:var(--tx)]'
                      : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      item.filled
                        ? 'bg-[color:var(--bronze)]/20 text-[color:var(--bronze)]'
                        : 'border border-[color:var(--line)]'
                    }`}
                  >
                    {item.filled && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </StudioPanel>
    </div>
  );
}
