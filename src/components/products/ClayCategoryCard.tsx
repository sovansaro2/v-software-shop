import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { CategoryInfo } from '../../types/product';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ClayCategoryCardProps {
  category: CategoryInfo;
}

export function ClayCategoryCard({ category }: ClayCategoryCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={!prefersReduced ? { y: -5, scale: 1.02 } : undefined}
      whileTap={!prefersReduced ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="h-full"
    >
      <Link
        to={`/products?category=${category.id}`}
        className="clay-card flex h-full flex-col items-center justify-center gap-2.5 p-3.5 text-center transition-colors sm:gap-4 sm:p-6 md:p-7"
      >
        <div className="flex aspect-square w-full max-w-[100px] items-center justify-center overflow-hidden rounded-[20px] bg-[#FFFAF2] sm:max-w-[152px] sm:rounded-[24px]">
          <img
            src={category.image}
            alt={category.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="clay-image-blend h-full w-full object-contain scale-[1.06]"
          />
        </div>
        <span className="text-xs font-bold tracking-tight text-[#263832] sm:text-base md:text-lg">
          {category.label}
        </span>
      </Link>
    </motion.div>
  );
}
