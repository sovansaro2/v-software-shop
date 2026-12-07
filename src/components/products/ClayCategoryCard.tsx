import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { CategoryInfo } from '../../types/product';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { GROUNDED_HOVER, GROUNDED_TAP, MOTION_TRANSITION } from '../../lib/motion';

interface ClayCategoryCardProps {
  category: CategoryInfo;
}

export function ClayCategoryCard({ category }: ClayCategoryCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={!prefersReduced ? GROUNDED_HOVER.card : undefined}
      whileTap={!prefersReduced ? GROUNDED_TAP.button : undefined}
      transition={MOTION_TRANSITION.product}
      className="h-full"
    >
      <Link
        to={`/products?category=${category.id}`}
        className="glass-card flex h-full flex-col items-center justify-center gap-2.5 p-4 text-center transition-colors sm:gap-4 sm:p-6"
      >
        <div className="glass-well flex aspect-square w-full max-w-[100px] items-center justify-center overflow-hidden rounded-[20px] sm:max-w-[144px] sm:rounded-[22px]">
          <img
            src={category.image}
            alt={category.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain p-2"
          />
        </div>
        <span className="text-xs font-bold tracking-tight text-[color:var(--tx)] sm:text-base">
          {category.label}
        </span>
      </Link>
    </motion.div>
  );
}
