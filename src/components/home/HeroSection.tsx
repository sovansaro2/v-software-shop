import { motion } from 'motion/react';
import { ASSETS } from '../../assets/assets';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function HeroSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Featured software showcase"
      className="relative overflow-hidden rounded-[32px] bg-[#FFF5E6] py-2 sm:py-4"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative mx-auto flex h-[220px] w-full max-w-[920px] items-center justify-center sm:h-[260px] md:h-[380px] lg:h-[430px]"
      >
        {/* Subtle floating decorative clay accent pebble (disabled for reduced motion) */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute left-[8%] top-[16%] hidden h-7 w-7 rounded-full border border-white/80 bg-[#DDF2D5] shadow-[4px_6px_14px_rgba(39,155,101,0.16),inset_2px_2px_5px_rgba(255,255,255,0.9)] sm:block"
        />
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
          transition={{
            duration: 3.9,
            delay: 0.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute right-[10%] top-[22%] hidden h-5 w-5 rounded-full border border-white/80 bg-[#FBE39E] shadow-[4px_6px_12px_rgba(166,122,70,0.14),inset_2px_2px_4px_rgba(255,255,255,0.9)] sm:block"
        />

        <img
          src={ASSETS.heroWorkspace}
          alt="Soft 3D clay illustration of a pastel laptop, software package, download icon, settings gear, and potted plant on a cream platform"
          referrerPolicy="no-referrer"
          className="clay-image-blend h-full w-full object-contain"
        />
      </motion.div>
    </section>
  );
}
