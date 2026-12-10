import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';

function ArchitecturalMark({ className = 'h-1.5 w-1.5' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rotate-45 bg-[color:var(--bronze)] ${className}`}
    />
  );
}

export default function AboutPage() {
  const prefersReduced = useReducedMotion();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerGlintRef = useRef<HTMLDivElement>(null);

  // Full-page scroll progress for optical light sweep & subtle parallax
  const { scrollYProgress } = useScroll();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Full-viewport optical glass reflection band sweeping seamlessly as the user scrolls
  const sheenY = useTransform(smoothProgress, [0, 1], ['-18vh', '108vh']);
  const sheenRotate = useTransform(smoothProgress, [0, 1], [-12, 8]);

  // Gentle depth parallax for delicate orbital rings floating directly in the open canvas
  const orbTopY = useTransform(smoothProgress, [0, 1], [0, -130]);
  const orbBottomY = useTransform(smoothProgress, [0, 1], [0, 110]);
  const ringRotate = useTransform(smoothProgress, [0, 1], [0, 64]);

  // Subtle hero vertical drift on scroll for tactile depth
  const heroY = useTransform(smoothProgress, [0, 0.35], [0, -34]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.38], [1, 0.72]);

  // Full-viewport pointer glass glint (no box edge, completely seamless)
  useEffect(() => {
    if (prefersReduced) return;

    const handleMove = (e: globalThis.PointerEvent) => {
      if (!pointerGlintRef.current) return;
      pointerGlintRef.current.style.opacity = '1';
      pointerGlintRef.current.style.transform = `translate3d(${e.clientX - 280}px, ${e.clientY - 280}px, 0)`;
    };

    const handleLeave = () => {
      if (!pointerGlintRef.current) return;
      pointerGlintRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [prefersReduced]);

  return (
    <div ref={containerRef} className="relative mx-auto max-w-[840px] pb-20">
      {/* Edge-to-Edge Reading Progress Hairline Directly Under Top Menu Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-12 z-20 h-[2px]"
      >
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="h-full w-full bg-gradient-to-r from-[color:var(--accent)]/75 via-[color:var(--ink)] to-[color:var(--accent)]/75 dark:from-[color:var(--accent-2)]/75 dark:via-white dark:to-[color:var(--accent-2)]/75"
        />
      </div>

      {/* Full-Viewport Seamless Optical Glass Effects (Zero Container Borders or Boxes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Scroll-driven soft sunlit sheen across the whole screen */}
        {!prefersReduced && (
          <motion.div
            style={{ y: sheenY, rotate: sheenRotate }}
            className="absolute -inset-x-32 top-0 h-60 bg-gradient-to-b from-transparent via-white/55 to-transparent blur-3xl dark:via-[#7C44EB]/18"
          />
        )}

        {/* Cursor-following pure warm daylight sheen across the open canvas */}
        <div
          ref={pointerGlintRef}
          className="absolute left-0 top-0 h-[560px] w-[560px] rounded-full opacity-0 transition-opacity duration-700 [background:radial-gradient(circle,rgba(255,255,255,0.6)_0%,rgba(255,253,247,0.22)_34%,transparent_68%)] dark:[background:radial-gradient(circle,rgba(148,116,255,0.16)_0%,rgba(86,164,255,0.06)_34%,transparent_68%)]"
        />

        {/* Delicate floating orbital compass rings in deep parallax */}
        <motion.div
          style={prefersReduced ? undefined : { y: orbTopY, rotate: ringRotate }}
          className="absolute right-[7%] top-[14%] h-[360px] w-[360px] rounded-full border border-[color:var(--ink)]/[0.08] dark:border-white/[0.1]"
        >
          <span className="absolute inset-4 rounded-full border border-dashed border-[color:var(--accent)]/20 dark:border-[color:var(--accent-2)]/25" />
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[color:var(--ink)]/75 shadow-[0_0_0_3px_rgba(246,241,230,0.9)] dark:bg-white/80 dark:shadow-[0_0_0_3px_rgba(7,8,16,0.9)]" />
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { y: orbBottomY }}
          className="absolute bottom-[10%] left-[6%] h-[270px] w-[270px] rounded-full border border-[color:var(--ink)]/[0.07] dark:border-white/[0.09]"
        >
          <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[color:var(--accent)]/85 shadow-[0_0_0_3px_rgba(246,241,230,0.9)] dark:bg-[color:var(--accent-2)] dark:shadow-[0_0_0_3px_rgba(7,8,16,0.9)]" />
        </motion.div>
      </div>

      {/* Pure Seamless Editorial Typography Flowing Directly Over the App Background */}
      <article className="relative z-10 px-2 pt-10 sm:px-6 sm:pt-16">
        {/* Opening Hero Statement */}
        <motion.header
          style={prefersReduced ? undefined : { y: heroY, opacity: heroOpacity }}
          className="pb-20 sm:pb-28"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2.5 text-xs font-medium text-[color:var(--mut)]"
          >
            <ArchitecturalMark />
            <span>{t.about.kickerBrand}</span>
            <span aria-hidden="true" className="text-[color:var(--ink)]/28 dark:text-white/30">
              ·
            </span>
            <span>{t.about.kickerPage}</span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-7 max-w-3xl text-balance text-3xl font-bold leading-[1.45] text-[color:var(--tx)] sm:text-5xl sm:leading-[1.35]"
          >
            {t.about.headline}
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-8 max-w-[62ch] text-base leading-[2] text-[color:var(--tx-secondary)] sm:text-lg"
          >
            {t.about.lead}
          </motion.p>

          {/* Subtle Animated Scroll Cue */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.42 }}
            className="mt-14 flex items-center gap-4 text-xs text-[color:var(--mut)]"
          >
            <span className="relative h-9 w-px overflow-hidden bg-[color:var(--ink)]/18 dark:bg-white/20">
              {!prefersReduced && (
                <motion.span
                  animate={{ y: ['-100%', '240%'] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-[color:var(--ink)] to-transparent dark:via-white"
                />
              )}
            </span>
            <span>{t.about.scrollCue}</span>
          </motion.div>
        </motion.header>

        {/* Seamless Editorial Chapters — Title + 3 Concise Points */}
        <div className="divide-y divide-[color:var(--ink)]/[0.09] dark:divide-white/[0.1]">
          {t.about.chapters.map((chapter) => (
            <motion.section
              key={chapter.number}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="grid grid-cols-1 gap-5 py-12 sm:py-16 md:grid-cols-12 md:gap-8"
            >
              {/* Left Index & Minimal Rule */}
              <div className="flex items-center gap-3 md:col-span-3 md:flex-col md:items-start md:gap-2">
                <span className="font-mono text-sm font-bold text-[color:var(--bronze)] tabular-nums">
                  {chapter.number}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-[color:var(--ink)]/20 dark:bg-white/20 md:w-10"
                />
                <span className="text-xs text-[color:var(--mut)]">{chapter.kicker}</span>
              </div>

              {/* Right Title + 3 Concise Points */}
              <div className="md:col-span-9">
                <h2 className="text-balance text-2xl font-bold leading-[1.45] text-[color:var(--tx)] sm:text-[28px]">
                  {chapter.title}
                </h2>

                <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {chapter.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2.5 text-sm font-medium text-[color:var(--tx-secondary)]"
                    >
                      <ArchitecturalMark className="h-1.5 w-1.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Closing Poetic Sign-Off Directly on Open Canvas */}
        <motion.footer
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 border-t border-[color:var(--line)] pt-16 text-center sm:pt-20"
        >
          <div className="mx-auto flex items-center justify-center gap-3 text-[color:var(--bronze)]">
            <span aria-hidden="true" className="h-px w-12 bg-[color:var(--ink)]/18 dark:bg-white/20" />
            <ArchitecturalMark />
            <span aria-hidden="true" className="h-px w-12 bg-[color:var(--ink)]/18 dark:bg-white/20" />
          </div>

          <blockquote className="mx-auto mt-8 max-w-2xl text-balance text-lg font-medium leading-[2] text-[color:var(--tx)] sm:text-xl">
            &laquo; {t.about.quote} &raquo;
          </blockquote>

          <p className="mt-8 text-xs tracking-[0.24em] text-[color:var(--mut)]">
            {t.about.signature}
          </p>
        </motion.footer>
      </article>
    </div>
  );
}
