import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  FileArchive,
  Images,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayModal } from '../components/ui/ClayModal';
import { ProductAppIcon } from '../components/products/ProductAppIcon';
import {
  StudioPanel,
  StudioStatusLabel,
} from '../components/studio/StudioGlass';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLanguageStore } from '../store/languageStore';
import { useToastStore } from '../store/toastStore';
import { getTranslations } from '../i18n/translations';
import { DESKTOP_PRODUCTS, MOBILE_PRODUCTS } from '../data/products';
import type { ProductStatus } from '../types/product';
import {
  deleteSoftwareItem,
  importStarterCatalogToFirestore,
  type SoftwareDocument,
} from '../services/softwareService';
import { formatPlatforms } from '../utils/format';

type ListFilter = 'all' | 'Windows' | 'macOS' | 'mobile';

export default function ManageSoftwarePage() {
  const navigate = useNavigate();
  const lang = useLanguageStore((state) => state.lang);
  const showToast = useToastStore((state) => state.showToast);
  const t = getTranslations(lang);
  const { authReady, user, isAdmin } = useAuth();
  const { managedItems, loading: catalogLoading, refreshCatalog } = useCatalog();

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<ListFilter>('all');

  const [deleteTarget, setDeleteTarget] = useState<SoftwareDocument | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const [importingStarter, setImportingStarter] = useState(false);

  const stats = useMemo(() => {
    const published = managedItems.filter(
      (i) => i.status === 'available'
    ).length;
    const draft = managedItems.length - published;
    const downloads = managedItems.reduce(
      (sum, item) => sum + (item.downloadCount ?? 0),
      0
    );
    return { total: managedItems.length, published, draft, downloads };
  }, [managedItems]);

  const filteredItems = useMemo(() => {
    return managedItems.filter((item) => {
      if (platformFilter === 'Windows' && !item.platforms.includes('Windows')) {
        return false;
      }
      if (platformFilter === 'macOS' && !item.platforms.includes('macOS')) {
        return false;
      }
      if (platformFilter === 'mobile' && item.deviceType !== 'mobile') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.tagline.toLowerCase().includes(q) ||
          item.version.toLowerCase().includes(q) ||
          item.platforms.some((p) => p.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [managedItems, platformFilter, searchQuery]);

  const statusText = (status: ProductStatus) => {
    if (status === 'available') return t.manage.statusAvailable;
    if (status === 'draft') return t.manage.statusDraft;
    return t.manage.statusComingSoon;
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteSoftwareItem(deleteTarget);
      await refreshCatalog();
      showToast(t.manage.deletedToast, 'info');
      setDeleteTarget(null);
    } catch {
      showToast(t.manage.saveError, 'info');
    } finally {
      setDeleting(false);
    }
  };

  const handleImportStarter = async () => {
    if (!user || importingStarter) return;
    setImportingStarter(true);
    try {
      await importStarterCatalogToFirestore(user, [
        ...DESKTOP_PRODUCTS.slice(0, 7),
        ...MOBILE_PRODUCTS.slice(0, 3),
      ]);
      await refreshCatalog();
      showToast(t.manage.importedToast, 'success');
    } catch {
      showToast(t.manage.saveError, 'info');
    } finally {
      setImportingStarter(false);
    }
  };

  // --- LOADING GATE ---
  if (!authReady) {
    return (
      <div className="mx-auto max-w-md py-16">
        <ClayCard className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <Loader2
            className="h-5 w-5 animate-spin text-[color:var(--mut)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[color:var(--mut)]">
            {t.login.loadingAccount}
          </p>
        </ClayCard>
      </div>
    );
  }

  // --- SIGNED OUT GATE ---
  if (!user) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="p-8 text-center">
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.manage.signInRequiredTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
            {t.manage.signInRequiredBody}
          </p>
          <div className="mt-6">
            <Link to="/login">
              <ClayButton>{t.manage.signInAction}</ClayButton>
            </Link>
          </div>
        </ClayCard>
      </div>
    );
  }

  // --- NON-ADMIN GATE ---
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="p-8 text-center">
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.manage.restrictedTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
            {t.manage.restrictedBody}
          </p>
          <div className="mt-6">
            <Link to="/">
              <ClayButton variant="secondary">{t.manage.backToStore}</ClayButton>
            </Link>
          </div>
        </ClayCard>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 pb-10">
      {/* Spatial Glass Page Header */}
      <StudioPanel elevated className="px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="name-shimmer text-2xl font-bold sm:text-[28px]">
              {t.manage.title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[color:var(--mut)] sm:text-sm">
              {t.manage.subtitle}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[color:var(--mut)] tabular-nums">
              <span>
                {t.manage.totalLabel}{' '}
                <strong className="font-bold text-[color:var(--tx)]">
                  {stats.total}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[color:var(--bronze)]">
                ·
              </span>
              <span>
                {t.manage.publishedLabel}{' '}
                <strong className="font-bold text-[color:var(--tx)]">
                  {stats.published}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[color:var(--bronze)]">
                ·
              </span>
              <span>
                {t.manage.draftLabel}{' '}
                <strong className="font-bold text-[color:var(--tx)]">
                  {stats.draft}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[color:var(--bronze)]">
                ·
              </span>
              <span
                className="inline-flex items-center gap-1"
                title={lang === 'km' ? 'ចំនួនទាញយកសរុប' : 'Total downloads'}
              >
                <Download className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                <strong className="font-mono font-bold text-[color:var(--tx)]">
                  {stats.downloads.toLocaleString('en-US')}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {managedItems.length === 0 && !catalogLoading && (
              <ClayButton
                type="button"
                variant="secondary"
                size="sm"
                disabled={importingStarter}
                onClick={() => void handleImportStarter()}
              >
                {importingStarter && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {importingStarter
                    ? t.manage.importingStarter
                    : t.manage.importStarter}
                </span>
              </ClayButton>
            )}

            <button
              type="button"
              onClick={() => navigate('/manage/new')}
              className="studio-btn-champagne inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-xs font-bold sm:text-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.manage.addSoftware}</span>
            </button>
          </div>
        </div>
      </StudioPanel>

      {/* Frosted Catalog Container */}
      <StudioPanel className="overflow-hidden">
        {/* Search & Platform Filter Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[color:var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--mut)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.manage.searchPlaceholder}
              className="glass-input min-h-[40px] w-full py-2 pl-10 pr-3.5 text-sm text-[color:var(--tx)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-1">
            {(
              [
                ['all', t.manage.filterAll],
                ['Windows', 'Windows'],
                ['macOS', 'macOS'],
                ['mobile', t.manage.filterMobile],
              ] as [ListFilter, string][]
            ).map(([filterKey, label]) => {
              const active = platformFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setPlatformFilter(filterKey)}
                  className={`min-h-[32px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.14]'
                      : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Application Catalog Rows */}
        {catalogLoading ? (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-[color:var(--mut)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t.login.loadingAccount}</span>
          </div>
        ) : managedItems.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h2 className="text-base font-bold text-[color:var(--tx)]">
              {t.manage.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[color:var(--mut)] sm:text-sm">
              {t.manage.emptyBody}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/manage/new')}
                className="studio-btn-champagne inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-5 text-xs font-bold cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.manage.addSoftware}</span>
              </button>
              <ClayButton
                type="button"
                variant="secondary"
                size="sm"
                disabled={importingStarter}
                onClick={() => void handleImportStarter()}
              >
                {importingStarter && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {importingStarter
                    ? t.manage.importingStarter
                    : t.manage.importStarter}
                </span>
              </ClayButton>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-[color:var(--mut)]">
            {t.manage.noMatch}
          </div>
        ) : (
          <ul className="divide-y divide-[color:var(--line)]">
            {filteredItems.map((item) => (
              <li
                key={item.id}
                className="group flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-white/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:hover:bg-white/[0.035]"
              >
                {/* Left: 3D Metallic Icon + Title + Unboxed Metadata */}
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative shrink-0 transition-transform duration-150 group-hover:scale-[1.02]">
                    <ProductAppIcon iconId={item.icon} size="sm" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/manage/edit/${item.id}`}
                        className="truncate text-sm font-bold text-[color:var(--tx)] transition hover:text-[color:var(--bronze)] sm:text-base"
                      >
                        {item.name}
                      </Link>
                      <span className="text-xs font-semibold tabular-nums text-[color:var(--bronze)]">
                        v{item.version}
                      </span>
                      <StudioStatusLabel
                        status={item.status}
                        label={statusText(item.status)}
                      />
                    </div>

                    {item.tagline && (
                      <p className="mt-0.5 truncate text-xs text-[color:var(--mut)]">
                        {item.tagline}
                      </p>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[color:var(--mut)] tabular-nums">
                      <span className="font-medium text-[color:var(--tx)]">
                        {formatPlatforms(item.platforms)}
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="font-bold text-[color:var(--tx)]">
                        {item.isFree ? t.panel.free : `$${item.price}`}
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileArchive className="h-3.5 w-3.5 opacity-70" />
                        <span>
                          {item.hasPackage || item.packageUrl
                            ? item.fileSize || t.manage.fileAttached
                            : t.manage.noFileAttached}
                        </span>
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Images className="h-3.5 w-3.5 opacity-70" />
                        <span>
                          {item.screenshots.length}{' '}
                          {t.manage.screenshotsCountSuffix}
                        </span>
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span
                        className="inline-flex items-center gap-1"
                        title={lang === 'km' ? 'ចំនួនទាញយក' : 'Downloads'}
                      >
                        <Download className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        <span className="font-mono">
                          {(item.downloadCount ?? 0).toLocaleString('en-US')}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Edit & Delete Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => navigate(`/manage/edit/${item.id}`)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-white/80 px-3.5 text-xs font-semibold text-[color:var(--tx)] transition hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.manage.editAction}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`${t.manage.deleteAction} ${item.name}`}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[color:var(--line)] px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.manage.deleteAction}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </StudioPanel>

      {/* Elevated Delete Confirmation Modal */}
      <ClayModal
        open={Boolean(deleteTarget)}
        onClose={deleting ? () => {} : () => setDeleteTarget(null)}
        title={t.manage.deleteModalTitle}
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <div>
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-3.5">
              <ProductAppIcon iconId={deleteTarget.icon} size="xs" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[color:var(--tx)]">
                  {deleteTarget.name}
                </p>
                <p className="text-xs text-[color:var(--mut)] tabular-nums">
                  v{deleteTarget.version} ·{' '}
                  {formatPlatforms(deleteTarget.platforms)}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[color:var(--mut)]">
              {t.manage.deleteModalBody}
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <ClayButton
                type="button"
                variant="secondary"
                size="sm"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                {t.manage.cancel}
              </ClayButton>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-rose-600 px-4 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {deleting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                <span>
                  {deleting ? t.manage.deleting : t.manage.confirmDelete}
                </span>
              </button>
            </div>
          </div>
        )}
      </ClayModal>
    </div>
  );
}
