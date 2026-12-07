import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { ClayModal } from '../ui/ClayModal';
import { getProductTagline } from '../../data/products';
import { ProductAppIcon } from '../products/ProductAppIcon';
import { formatPlatforms, formatPrice } from '../../utils/format';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';
import { useCatalog } from '../../context/CatalogContext';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const { allAvailableProducts: allProducts } = useCatalog();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts;
    return allProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.taglineEn.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.descriptionEn.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.platforms.some((p) => p.toLowerCase().includes(q))
    );
  }, [allProducts, query]);

  return (
    <ClayModal open={open} onClose={onClose} title={t.search.title}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--mut)]"
          aria-hidden="true"
        />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          aria-label={t.search.title}
          className="glass-input min-h-[46px] w-full pl-10 pr-4 text-sm text-[color:var(--tx)] focus:outline-none"
        />
      </div>

      <div className="mt-4 space-y-2">
        {results.length === 0 ? (
          <p className="glass-well px-4 py-8 text-center text-sm text-[color:var(--mut)]">
            {t.search.emptyPrefix} &ldquo;{query}&rdquo; {t.search.emptySuffix}
          </p>
        ) : (
          results.map((product) => {
            const targetPath =
              product.deviceType === 'mobile'
                ? `/mobile?app=${product.slug}`
                : `/?app=${product.slug}`;
            return (
              <Link
                key={product.id}
                to={targetPath}
                onClick={onClose}
                className="flex items-center gap-3.5 rounded-[16px] border border-[color:var(--line)] bg-white/55 p-3 transition-colors hover:border-black/20 hover:bg-white/85 dark:bg-white/[0.05] dark:hover:border-white/20 dark:hover:bg-white/[0.1]"
              >
                <ProductAppIcon iconId={product.icon} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[color:var(--tx)]">
                    {product.name}
                  </p>
                  <p className="text-xs text-[color:var(--mut)]">
                    {product.deviceType === 'mobile'
                      ? t.search.mobile
                      : t.search.desktop}{' '}
                    · {getProductTagline(product, lang)} ·{' '}
                    {formatPlatforms(product.platforms)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[color:var(--tx)] tabular-nums">
                  {formatPrice(product)}
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[color:var(--mut)]"
                  aria-hidden="true"
                />
              </Link>
            );
          })
        )}
      </div>
    </ClayModal>
  );
}
