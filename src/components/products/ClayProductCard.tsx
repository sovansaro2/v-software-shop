import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductAppIcon } from './ProductAppIcon';
import { formatPlatforms, formatPrice } from '../../utils/format';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useLanguageStore } from '../../store/languageStore';
import { GROUNDED_HOVER, MOTION_TRANSITION } from '../../lib/motion';

interface ClayProductCardProps {
  product: Product;
  layout?: 'grid' | 'row';
}

export function ClayProductCard({
  product,
  layout = 'grid',
}: ClayProductCardProps) {
  const prefersReduced = useReducedMotion();
  const lang = useLanguageStore((state) => state.lang);
  const openLabel = lang === 'km' ? 'បើកមើល' : 'Open';
  const inspectUrl =
    product.deviceType === 'mobile'
      ? `/mobile?app=${product.slug}`
      : `/?app=${product.slug}`;

  if (layout === 'row') {
    return (
      <article className="glass-card-sm flex items-center gap-3.5 p-3.5">
        <Link
          to={inspectUrl}
          aria-label={`View ${product.name}`}
          className="shrink-0"
        >
          <ProductAppIcon iconId={product.icon} size="sm" />
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            to={inspectUrl}
            className="block truncate text-[15px] font-bold text-[color:var(--tx)] hover:text-[color:var(--bronze)]"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-[color:var(--mut)]">
            {formatPlatforms(product.platforms)}
          </p>
          <p className="mt-1 text-sm font-bold text-[color:var(--tx)] tabular-nums">
            {formatPrice(product)}
          </p>
        </div>

        <Link
          to={inspectUrl}
          aria-label={`View ${product.name}`}
          title={openLabel}
          className="glass-btn-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
        >
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </article>
    );
  }

  return (
    <motion.article
      whileHover={!prefersReduced ? GROUNDED_HOVER.card : undefined}
      transition={MOTION_TRANSITION.product}
      className="glass-card flex h-full flex-col p-5 sm:p-6"
    >
      <Link
        to={inspectUrl}
        className="glass-well flex flex-col items-center py-7 transition-colors hover:bg-[color:var(--surface)]"
      >
        <ProductAppIcon iconId={product.icon} size="lg" />
      </Link>

      <div className="mt-5 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={inspectUrl}
              className="block truncate text-base font-bold text-[color:var(--tx)] transition-colors hover:text-[color:var(--bronze)]"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-xs font-medium text-[color:var(--mut)]">
              {formatPlatforms(product.platforms)}
            </p>
          </div>
          <span className="shrink-0 text-base font-extrabold text-[color:var(--tx)] tabular-nums">
            {formatPrice(product)}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[color:var(--mut)]">
          {product.description}
        </p>

        <div className="mt-5 flex items-center justify-end gap-3 pt-1">
          <Link
            to={inspectUrl}
            className="glass-btn-soft inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors"
          >
            <span>{openLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
