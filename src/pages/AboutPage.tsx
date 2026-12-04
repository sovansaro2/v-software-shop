import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';

function FourPointStar({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2C12.5 8.4 15.6 11.5 22 12C15.6 12.5 12.5 15.6 12 22C11.5 15.6 8.4 12.5 2 12C8.4 11.5 11.5 8.4 12 2Z"
        fill="currentColor"
      />
    </svg>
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
        className="pointer-events-none fixed inset-x-0 top-10 z-20 h-[2px]"
      >
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="h-full w-full bg-gradient-to-r from-[#8C785B]/75 via-[#1A1815] to-[#8C785B]/75"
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
            className="absolute -inset-x-32 top-0 h-60 bg-gradient-to-b from-transparent via-white/55 to-transparent blur-3xl"
          />
        )}

        {/* Cursor-following pure warm daylight sheen across the open canvas */}
        <div
          ref={pointerGlintRef}
          className="absolute left-0 top-0 h-[560px] w-[560px] rounded-full opacity-0 transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.6) 0%, rgba(255,253,247,0.22) 34%, transparent 68%)',
          }}
        />

        {/* Delicate floating orbital compass rings in deep parallax */}
        <motion.div
          style={prefersReduced ? undefined : { y: orbTopY, rotate: ringRotate }}
          className="absolute right-[7%] top-[14%] h-[360px] w-[360px] rounded-full border border-[#1A1815]/[0.08]"
        >
          <span className="absolute inset-4 rounded-full border border-dashed border-[#8C785B]/20" />
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#1A1815]/75 shadow-[0_0_0_3px_rgba(246,241,230,0.9)]" />
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { y: orbBottomY }}
          className="absolute bottom-[10%] left-[6%] h-[270px] w-[270px] rounded-full border border-[#1A1815]/[0.07]"
        >
          <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#8C785B]/85 shadow-[0_0_0_3px_rgba(246,241,230,0.9)]" />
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
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2.5 text-xs font-medium text-[color:var(--mut)]"
          >
            <FourPointStar className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
            <span>{t.about.kickerBrand}</span>
            <span aria-hidden="true" className="text-[#1A1815]/28">
              ·
            </span>
            <span>{t.about.kickerPage}</span>
          </motion.div>

          <motion.h1
            initial={
              prefersReduced
                ? false
                : { opacity: 0, y: 20, filter: 'blur(10px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.9,
              delay: 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-7 max-w-3xl text-balance text-3xl font-bold leading-[1.45] text-[color:var(--tx)] sm:text-5xl sm:leading-[1.35]"
          >
            {t.about.headline}
          </motion.h1>

          <motion.p
            initial={
              prefersReduced
                ? false
                : { opacity: 0, y: 18, filter: 'blur(8px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.9,
              delay: 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-8 max-w-[62ch] text-base leading-[2] text-[#453F37] sm:text-lg"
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
            <span className="relative h-9 w-px overflow-hidden bg-[#1A1815]/18">
              {!prefersReduced && (
                <motion.span
                  animate={{ y: ['-100%', '240%'] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-[#1A1815] to-transparent"
                />
              )}
            </span>
            <span>{t.about.scrollCue}</span>
          </motion.div>
        </motion.header>

        {/* Seamless Editorial Chapters — Hairline-Divided Directly on Open Canvas */}
        <div className="divide-y divide-[#1A1815]/[0.09]">
          {t.about.chapters.map((chapter) => (
            <motion.section
              key={chapter.number}
              initial={
                prefersReduced
                  ? false
                  : { opacity: 0, y: 40, filter: 'blur(10px)' }
              }
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.22 }}
              transition={{
                duration: 0.85,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="grid grid-cols-1 gap-6 py-16 sm:py-20 md:grid-cols-12 md:gap-8"
            >
              {/* Left Index & Minimal Symbol */}
              <div className="flex items-center gap-3 md:col-span-3 md:flex-col md:items-start md:gap-2.5">
                <span className="text-sm font-bold tracking-widest text-[color:var(--bronze)] tabular-nums">
                  {chapter.number}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-[#1A1815]/20 md:w-10"
                />
                <span className="text-xs text-[color:var(--mut)]">{chapter.kicker}</span>
              </div>

              {/* Right Pure Typographic Prose */}
              <div className="md:col-span-9">
                <h2 className="text-balance text-2xl font-bold leading-[1.5] text-[color:var(--tx)] sm:text-[30px]">
                  {chapter.title}
                </h2>

                <div className="mt-5 space-y-5 text-[15px] leading-[2] text-[#453F37] sm:text-base">
                  {chapter.paragraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>

                <p className="mt-7 flex items-center gap-2 text-xs font-medium text-[color:var(--mut)]">
                  <span aria-hidden="true" className="text-[color:var(--bronze)]">
                    ✦
                  </span>
                  <span>{chapter.footnote}</span>
                </p>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Closing Poetic Sign-Off Directly on Open Canvas */}
        <motion.footer
          initial={
            prefersReduced
              ? false
              : { opacity: 0, y: 30, filter: 'blur(8px)' }
          }
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 border-t border-[#1A1815]/[0.09] pt-16 text-center sm:pt-20"
        >
          <div className="mx-auto flex items-center justify-center gap-3 text-[color:var(--bronze)]">
            <span aria-hidden="true" className="h-px w-12 bg-[#1A1815]/18" />
            <FourPointStar className="h-4 w-4" />
            <span aria-hidden="true" className="h-px w-12 bg-[#1A1815]/18" />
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
