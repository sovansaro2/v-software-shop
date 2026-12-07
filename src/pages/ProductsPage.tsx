import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import type { ProductCategory, ProductPlatform } from '../types/product';
import { ClayProductCard } from '../components/products/ClayProductCard';
import { ClayButton } from '../components/ui/ClayButton';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useCatalog } from '../context/CatalogContext';
import { MOTION_TRANSITION } from '../lib/motion';

type CategoryFilter = 'all' | ProductCategory;
type PlatformFilter = 'all' | ProductPlatform;

export default function ProductsPage() {
  const prefersReduced = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory =
    (searchParams.get('category') as CategoryFilter) || 'all';

  const [category, setCategory] = useState<CategoryFilter>(
    ['all', 'software', 'utilities', 'tools'].includes(initialCategory)
      ? initialCategory
      : 'all'
  );
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [query, setQuery] = useState('');

  const { allAvailableProducts: availableProducts } = useCatalog();

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    if (next === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    return availableProducts.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (platform !== 'all' && !product.platforms.includes(platform))
        return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const matches =
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [availableProducts, category, platform, query]);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[color:var(--tx)] sm:text-3xl">
            Applications
          </h1>
          <p className="mt-1 text-sm text-[color:var(--mut)]">
            Windows &amp; macOS desktop software.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--mut)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps..."
            aria-label="Filter products by name"
            className="glass-input min-h-[42px] w-full pl-10 pr-4 text-sm text-[color:var(--tx)] focus:outline-none"
          />
        </div>
      </div>

      {/* Category & Platform Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            onClick={() => handleCategoryChange('all')}
            className={`min-h-[38px] rounded-[13px] px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:text-sm ${
              category === 'all'
                ? 'border border-[color:var(--line)] bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.14]'
                : 'border border-[color:var(--line)] bg-white/45 text-[color:var(--mut)] hover:bg-white/75 hover:text-[color:var(--tx)] dark:bg-white/[0.05] dark:hover:bg-white/[0.1]'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`min-h-[38px] rounded-[13px] px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors sm:text-sm ${
                category === cat.id
                  ? 'border border-[color:var(--line)] bg-white text-[color:var(--tx)] shadow-xs dark:bg-white/[0.14]'
                  : 'border border-[color:var(--line)] bg-white/45 text-[color:var(--mut)] hover:bg-white/75 hover:text-[color:var(--tx)] dark:bg-white/[0.05] dark:hover:bg-white/[0.1]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div
          className="flex items-center gap-1.5"
          aria-label="Filter by platform"
        >
          {(['all', 'Windows', 'macOS'] as PlatformFilter[]).map((os) => (
            <button
              key={os}
              type="button"
              onClick={() => setPlatform(os)}
              className={`min-h-[36px] rounded-[12px] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                platform === os
                  ? 'bg-[#1A1815] text-[#FAF7F0] shadow-sm dark:bg-[#F5F3EE] dark:text-[#0B0C14]'
                  : 'border border-[color:var(--line)] bg-white/45 text-[color:var(--mut)] hover:bg-white/75 hover:text-[color:var(--tx)] dark:bg-white/[0.05] dark:hover:bg-white/[0.1]'
              }`}
            >
              {os === 'all' ? 'All OS' : os}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredProducts.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center p-10 text-center">
          <p className="text-base font-bold text-[color:var(--tx)]">
            No matching apps found
          </p>
          <p className="mt-1.5 text-sm text-[color:var(--mut)]">
            Try clearing your filter to view all available software.
          </p>
          <ClayButton
            variant="secondary"
            size="sm"
            className="mt-5"
            onClick={() => {
              handleCategoryChange('all');
              setPlatform('all');
              setQuery('');
            }}
          >
            Reset Filters
          </ClayButton>
        </div>
      ) : (
        <>
          {/* Mobile horizontal list */}
          <div className="space-y-3 sm:hidden">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...MOTION_TRANSITION.product,
                  delay: Math.min(index * 0.035, 0.2),
                }}
              >
                <ClayProductCard product={product} layout="row" />
              </motion.div>
            ))}
          </div>

          {/* Tablet / Desktop grid */}
          <div className="hidden grid-cols-2 gap-6 sm:grid lg:grid-cols-3">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...MOTION_TRANSITION.product,
                  delay: Math.min(index * 0.035, 0.2),
                }}
              >
                <ClayProductCard product={product} layout="grid" />
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
