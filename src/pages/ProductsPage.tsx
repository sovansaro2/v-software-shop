import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Gamepad2, Search, X } from 'lucide-react';
import {
  getProductDescription,
  getProductTagline,
} from '../data/products';
import type {
  Product,
  ProductCategory,
  ProductDeviceType,
  ProductPlatform,
} from '../types/product';
import { ProductAppIcon } from '../components/products/ProductAppIcon';
import { PlatformVectorIcon } from '../components/studio/StudioGlass';
import { ClayButton } from '../components/ui/ClayButton';
import { TiltCard } from '../components/ui/TiltCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useCatalog } from '../context/CatalogContext';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';
import { MOTION_TRANSITION } from '../lib/motion';

type DeviceFilter = 'all' | ProductDeviceType;
type CategoryFilter = 'all' | ProductCategory;
type PlatformFilter = 'all' | ProductPlatform;

interface BentoLayoutSpec {
  spanClass: string;
  variant: 'hero' | 'wide' | 'compact';
}

/**
 * Computes balanced 12-column Bento Grid row spans so every row closes
 * flush on desktop (lg:grid-cols-12) and tablet (md:grid-cols-6) with
 * asymmetric editorial rhythm and zero lonely orphan tiles.
 */
function buildBentoLayouts(total: number): BentoLayoutSpec[] {
  if (total <= 0) return [];
  if (total === 1) {
    return [{ spanClass: 'md:col-span-6 lg:col-span-12', variant: 'hero' }];
  }

  const specs: BentoLayoutSpec[] = [];
  let cursor = 0;

  // Opening Bento duo (7 + 5 = 12 cols)
  specs.push({ spanClass: 'md:col-span-6 lg:col-span-7', variant: 'hero' });
  specs.push({ spanClass: 'md:col-span-6 lg:col-span-5', variant: 'wide' });
  cursor = 2;

  let rowIndex = 0;
  while (cursor < total) {
    const remaining = total - cursor;

    if (remaining === 1) {
      specs.push({ spanClass: 'md:col-span-6 lg:col-span-12', variant: 'wide' });
      cursor += 1;
    } else if (remaining === 2) {
      const flip = rowIndex % 2 === 1;
      specs.push({
        spanClass: flip
          ? 'md:col-span-3 lg:col-span-7'
          : 'md:col-span-3 lg:col-span-5',
        variant: 'wide',
      });
      specs.push({
        spanClass: flip
          ? 'md:col-span-3 lg:col-span-5'
          : 'md:col-span-3 lg:col-span-7',
        variant: 'wide',
      });
      cursor += 2;
    } else if (remaining === 4) {
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-6', variant: 'wide' });
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-6', variant: 'wide' });
      cursor += 2;
    } else if (rowIndex % 2 === 0) {
      // Three-up balanced row (4 + 4 + 4 = 12 cols)
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-4', variant: 'compact' });
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-4', variant: 'compact' });
      specs.push({ spanClass: 'md:col-span-6 lg:col-span-4', variant: 'compact' });
      cursor += 3;
    } else {
      // Asymmetric feature pair (5 + 7 = 12 cols)
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-5', variant: 'wide' });
      specs.push({ spanClass: 'md:col-span-3 lg:col-span-7', variant: 'wide' });
      cursor += 2;
    }
    rowIndex += 1;
  }

  return specs;
}

function getCategoryLabel(
  category: ProductCategory,
  t: ReturnType<typeof getTranslations>
): string {
  if (category === 'utilities') return t.catalog.catUtilities;
  if (category === 'tools') return t.catalog.catTools;
  if (category === 'games') return t.catalog.catGames;
  return t.catalog.catSoftware;
}

function getAppDestination(product: Product): string {
  const basePath = product.deviceType === 'mobile' ? '/mobile' : '/';
  return `${basePath}?app=${encodeURIComponent(product.slug)}`;
}

interface ProductsPageProps {
  lockedCategory?: ProductCategory;
}

export default function ProductsPage({ lockedCategory }: ProductsPageProps = {}) {
  const prefersReduced = useReducedMotion();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory =
    (searchParams.get('category') as CategoryFilter) || 'all';
  const initialDevice =
    (searchParams.get('device') as DeviceFilter) || 'all';

  const [device, setDevice] = useState<DeviceFilter>(
    ['all', 'desktop', 'mobile'].includes(initialDevice)
      ? initialDevice
      : 'all'
  );
  const [category, setCategory] = useState<CategoryFilter>(
    ['all', 'software', 'utilities', 'tools', 'games'].includes(initialCategory)
      ? initialCategory
      : 'all'
  );
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [query, setQuery] = useState('');

  const { allAvailableProducts } = useCatalog();
  const activeCategory: CategoryFilter = lockedCategory ?? category;
  const isGamesView = lockedCategory === 'games';
  const totalInActiveCategory = useMemo(
    () =>
      activeCategory === 'all'
        ? allAvailableProducts.length
        : allAvailableProducts.filter((p) => p.category === activeCategory)
            .length,
    [allAvailableProducts, activeCategory]
  );

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleDeviceChange = (nextDevice: DeviceFilter) => {
    setDevice(nextDevice);
    setPlatform('all');
    updateParam('device', nextDevice);
  };

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    setCategory(nextCategory);
    updateParam('category', nextCategory);
  };

  const platformOptions = useMemo<PlatformFilter[]>(() => {
    if (device === 'desktop') return ['all', 'macOS', 'Windows', 'Linux', 'Web'];
    if (device === 'mobile') return ['all', 'iOS', 'Android'];
    return ['all', 'macOS', 'Windows', 'iOS', 'Android', 'Web'];
  }, [device]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allAvailableProducts.filter((product) => {
      if (device !== 'all' && product.deviceType !== device) return false;
      if (activeCategory !== 'all' && product.category !== activeCategory) {
        return false;
      }
      if (platform !== 'all' && !product.platforms.includes(platform)) {
        return false;
      }
      if (q) {
        const haystack = [
          product.name,
          product.tagline,
          product.taglineEn,
          product.description,
          product.descriptionEn,
          product.category,
          ...product.platforms,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    // Prioritize featured apps at the top of the Bento Grid
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [allAvailableProducts, device, activeCategory, platform, query]);

  const bentoLayouts = useMemo(
    () => buildBentoLayouts(filteredProducts.length),
    [filteredProducts.length]
  );

  const hasActiveFilters =
    device !== 'all' ||
    (!lockedCategory && category !== 'all') ||
    platform !== 'all' ||
    query.trim().length > 0;

  const resetAllFilters = () => {
    setDevice('all');
    if (!lockedCategory) setCategory('all');
    setPlatform('all');
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  // Dedicated minimal empty state for /games when no games exist yet
  if (isGamesView && totalInActiveCategory === 0) {
    return (
      <div className="flex min-h-[52vh] items-center justify-center py-12">
        <div className="studio-glass flex flex-col items-center justify-center gap-3 rounded-[24px] px-12 py-12 text-center">
          <Gamepad2
            className="h-9 w-9 text-[color:var(--bronze)]"
            aria-hidden="true"
          />
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.catalog.gamesComingSoon}
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[color:var(--tx)] sm:text-3xl">
              {isGamesView ? t.catalog.gamesTitle : t.catalog.title}
            </h1>
            <span className="font-mono text-xs text-[color:var(--mut)]">
              {filteredProducts.length} {t.catalog.appsCountSuffix}
            </span>
          </div>
          {!isGamesView && (
            <p className="mt-1 text-sm text-[color:var(--mut)]">
              {t.catalog.subtitle}
            </p>
          )}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--mut)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            aria-label={t.catalog.searchAria}
            className="glass-input min-h-[42px] w-full pl-10 pr-9 text-sm text-[color:var(--tx)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.catalog.resetFilters}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[color:var(--mut)] transition-colors hover:text-[color:var(--tx)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Grounded Filter Bar: Device, Category & OS */}
      <div className="studio-glass flex flex-col gap-3 rounded-[20px] p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Device Segmented Group */}
          <div
            role="tablist"
            aria-label={t.catalog.deviceAll}
            className="inline-flex items-center rounded-[12px] border border-[color:var(--line)] bg-[color:var(--surface-soft)] p-0.5"
          >
            {(
              [
                { id: 'all', label: t.catalog.deviceAll },
                { id: 'desktop', label: t.catalog.deviceDesktop },
                { id: 'mobile', label: t.catalog.deviceMobile },
              ] as const
            ).map((item) => {
              const active = device === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleDeviceChange(item.id)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-[10px] px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[color:var(--ink)] text-[color:var(--ivory)]'
                      : 'text-[color:var(--mut)] hover:text-[color:var(--tx)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {!lockedCategory && (
            <>
              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-[color:var(--line)] sm:block"
              />

              {/* Category Segmented Tabs */}
              <div
                role="tablist"
                aria-label={t.panel.categoryLabel}
                className="flex flex-wrap items-center gap-1"
              >
                {(
                  [
                    { id: 'all', label: t.catalog.filterAll },
                    { id: 'software', label: t.catalog.catSoftware },
                    { id: 'utilities', label: t.catalog.catUtilities },
                    { id: 'tools', label: t.catalog.catTools },
                    { id: 'games', label: t.catalog.catGames },
                  ] as const
                ).map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleCategoryChange(item.id)}
                      className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-[10px] px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'border border-[color:var(--line-strong)] bg-[color:var(--surface-elevated)] text-[color:var(--tx)]'
                          : 'border border-transparent text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Platform Filter */}
        <div
          className="flex flex-wrap items-center gap-1"
          aria-label={t.stage.filterPlatformAria}
        >
          {platformOptions.map((os) => {
            const active = platform === os;
            return (
              <button
                key={os}
                type="button"
                aria-pressed={active}
                onClick={() => setPlatform(os)}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border border-[color:var(--line-accent)] bg-[color:var(--accent-soft)] font-semibold text-[color:var(--tx)]'
                    : 'border border-transparent text-[color:var(--mut)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)]'
                }`}
              >
                {os !== 'all' && (
                  <PlatformVectorIcon platform={os} className="h-3.5 w-3.5" />
                )}
                <span>{os === 'all' ? t.catalog.osAll : os}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bento Grid Results */}
      {filteredProducts.length === 0 ? (
        activeCategory === 'games' && totalInActiveCategory === 0 ? (
          <div className="studio-glass flex flex-col items-center justify-center gap-3 rounded-[24px] px-6 py-16 text-center">
            <Gamepad2
              className="h-9 w-9 text-[color:var(--bronze)]"
              aria-hidden="true"
            />
            <p className="text-base font-bold text-[color:var(--tx)]">
              {t.catalog.gamesComingSoon}
            </p>
          </div>
        ) : (
          <div className="studio-glass flex flex-col items-center justify-center rounded-[24px] px-6 py-14 text-center">
            <p className="text-base font-bold text-[color:var(--tx)]">
              {t.catalog.emptyTitle}
            </p>
            <p className="mt-1.5 text-sm text-[color:var(--mut)]">
              {t.catalog.emptySubtitle}
            </p>
            {hasActiveFilters && (
              <ClayButton
                variant="secondary"
                size="sm"
                className="mt-5"
                onClick={resetAllFilters}
              >
                {t.catalog.resetFilters}
              </ClayButton>
            )}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
          {filteredProducts.map((product, index) => {
            const spec = bentoLayouts[index] ?? {
              spanClass: 'md:col-span-3 lg:col-span-4',
              variant: 'compact' as const,
            };
            const isHero = spec.variant === 'hero';
            const isWide = spec.variant === 'wide';
            const tagline = getProductTagline(product, lang);
            const description = getProductDescription(product, lang);
            const categoryText = getCategoryLabel(product.category, t);
            const deviceText =
              product.deviceType === 'mobile'
                ? t.catalog.deviceMobile
                : t.catalog.deviceDesktop;
            const priceText =
              product.isFree || product.price === null || product.price === 0
                ? t.catalog.free
                : `$${product.price}`;

            return (
              <motion.div
                key={product.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...MOTION_TRANSITION.product,
                  delay: Math.min(index * 0.03, 0.18),
                }}
                className={spec.spanClass}
              >
                <TiltCard className="studio-glass h-full overflow-hidden rounded-[24px] transition-colors duration-150 hover:border-[color:var(--line-strong)]">
                  <Link
                    to={getAppDestination(product)}
                    className={`group relative flex h-full flex-col justify-between focus-visible:outline-none ${
                      isHero ? 'min-h-[250px] p-6 sm:p-7' : isWide ? 'min-h-[220px] p-5 sm:p-6' : 'min-h-[210px] p-5'
                    }`}
                  >
                  {/* Whisper-subtle corner specular tint — strictly grounded */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-[0.06] blur-3xl transition-opacity duration-200 group-hover:opacity-[0.11] dark:opacity-[0.16] dark:group-hover:opacity-[0.24]"
                    style={{ background: product.colors[0] }}
                  />

                  {/* Top Row: Icon + Metadata + Open Affordance */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div
                      className={`flex min-w-0 items-start ${
                        isHero ? 'gap-4 sm:gap-5' : 'gap-3.5'
                      }`}
                    >
                      <div className="shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
                        <ProductAppIcon
                          iconId={product.icon}
                          size={isHero ? 'lg' : 'md'}
                        />
                      </div>

                      <div className="min-w-0 pt-0.5">
                        {/* Quiet unboxed kicker metadata */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[color:var(--mut)]">
                          <span>{deviceText}</span>
                          <span aria-hidden="true">·</span>
                          <span>{categoryText}</span>
                          {product.isFeatured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[color:var(--bronze)]">
                                {t.catalog.featured}
                              </span>
                            </>
                          )}
                        </div>

                        <h2
                          className={`mt-1 truncate font-bold text-[color:var(--tx)] ${
                            isHero ? 'text-xl sm:text-2xl' : 'text-lg'
                          }`}
                        >
                          {product.name}
                        </h2>

                        <p className="mt-0.5 line-clamp-1 text-sm font-medium text-[color:var(--tx-secondary)]">
                          {tagline}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] transition-colors duration-150 group-hover:border-[color:var(--line-strong)] group-hover:text-[color:var(--tx)]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  {/* Description body */}
                  <p
                    className={`relative z-10 mt-4 text-sm leading-relaxed text-[color:var(--mut)] ${
                      isHero ? 'line-clamp-3 max-w-xl' : 'line-clamp-2'
                    }`}
                  >
                    {description}
                  </p>

                  {/* Bottom Hairline Footer: Platforms + Mono Specs + Price */}
                  <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--line)] pt-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-1.5 text-[color:var(--mut)]"
                        title={product.platforms.join(' · ')}
                      >
                        {product.platforms.map((os) => (
                          <PlatformVectorIcon
                            key={os}
                            platform={os}
                            className="h-3.5 w-3.5"
                          />
                        ))}
                      </div>

                      <div className="font-mono flex items-center gap-1.5 text-[11px] text-[color:var(--mut)]">
                        <span>v{product.version}</span>
                        {product.fileSize && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{product.fileSize}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-sm font-semibold text-[color:var(--tx)] ${
                          product.isFree || !product.price ? '' : 'font-mono'
                        }`}
                      >
                        {priceText}
                      </span>
                      <span className="text-xs font-semibold text-[color:var(--bronze)] transition-transform duration-150 group-hover:translate-x-0.5">
                        {t.catalog.openApp}
                      </span>
                    </div>
                  </div>
                  </Link>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
