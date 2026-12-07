import { ChevronDown } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useId, useRef } from 'react';
import type { SectionTransitionVariant } from '../utils/sectionTransitions';

interface SectionTransitionProps {
  targetId: string;
  actionLabel: string;
  ariaLabel: string;
  variant?: SectionTransitionVariant;
}

export function SectionTransition({
  targetId,
  actionLabel,
  ariaLabel,
  variant = 'editorial',
}: SectionTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gradId = useId().replace(/:/g, '');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Compositor-only transforms driven smoothly by scroll position
  const parallaxX = useTransform(scrollYProgress, [0, 1], [-36, 36]);
  const reverseParallaxX = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const lineScaleX = useTransform(scrollYProgress, [0.1, 0.55], [0.22, 1]);
  const veilOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.45, 0.95, 0.55]);

  const handleJump = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (variant === 'stage-enter') {
    return (
      <div
        ref={containerRef}
        data-testid="section-transition-stage-enter"
        className="relative w-full h-20 sm:h-24 overflow-hidden select-none mt-2 -mb-px"
      >
        {/* Soft atmospheric gradient transition dissolving into the dark video stage */}
        <motion.div
          style={{ opacity: veilOpacity }}
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/[0.04] dark:via-sky-400/[0.06] aurora:via-emerald-400/[0.09] to-[#09111E]/30 dark:to-[#050A14]/45 aurora:to-[#031116]/55 pointer-events-none"
        />

        {/* Parallax secondary horizon ridge */}
        <motion.div
          style={{ x: parallaxX }}
          aria-hidden="true"
          className="absolute inset-y-0 -inset-x-[8%] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,74 C290,14 610,96 960,34 C1180,-4 1320,58 1440,36 L1440,120 L0,120 Z"
              className="fill-blue-600/10 dark:fill-sky-400/12 aurora:fill-emerald-400/15"
            />
          </svg>
        </motion.div>

        {/* Primary sculpted stage crest seamlessly bonded to VideoReelsSection */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={`crest-enter-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="30%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="50%" stopColor="currentColor" stopOpacity="0.85" />
              <stop offset="70%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,48 C340,108 720,12 1080,68 C1260,96 1365,70 1440,56 L1440,121 L0,121 Z"
            className="fill-[#09111E] dark:fill-[#050A14] aurora:fill-[#031116]"
          />
          <path
            d="M0,48 C340,108 720,12 1080,68 C1260,96 1365,70 1440,56"
            fill="none"
            stroke={`url(#crest-enter-${gradId})`}
            strokeWidth="1.6"
            className="text-rose-500/65 aurora:text-emerald-400/65"
          />
          <path
            d="M0,48 C340,108 720,12 1080,68 C1260,96 1365,70 1440,56"
            fill="none"
            pathLength={100}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="text-rose-400/90 dark:text-rose-300/90 aurora:text-emerald-300 animate-crest-flow"
          />
        </svg>

        {/* Interactive page-down trigger */}
        <div className="relative z-10 h-full flex items-center justify-center px-4">
          <motion.button
            type="button"
            onClick={handleJump}
            aria-label={ariaLabel}
            whileHover={{ y: 2, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[36px] rounded-lg bg-slate-900/90 aurora:bg-[#062128]/95 hover:bg-slate-800 aurora:hover:bg-[#092C35] text-slate-100 aurora:text-emerald-200 border border-slate-700/80 aurora:border-teal-700/80 hover:border-rose-400/70 aurora:hover:border-emerald-400/80 shadow-md backdrop-blur-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 aurora:focus-visible:ring-emerald-400 transition-colors"
          >
            <span className="flex flex-col -space-y-1.5" aria-hidden="true">
              <ChevronDown className="w-3.5 h-3.5 text-rose-400 aurora:text-emerald-300 animate-chevron-cascade-a" />
              <ChevronDown className="w-3.5 h-3.5 text-rose-400/80 aurora:text-emerald-400/80 animate-chevron-cascade-b" />
            </span>
            <span>{actionLabel}</span>
          </motion.button>
        </div>
      </div>
    );
  }

  if (variant === 'stage-exit') {
    return (
      <div
        ref={containerRef}
        data-testid="section-transition-stage-exit"
        className="relative w-full h-24 sm:h-28 overflow-hidden select-none -mt-px mb-2"
      >
        {/* Atmospheric mist feather below the video stage */}
        <motion.div
          style={{ opacity: veilOpacity }}
          aria-hidden="true"
          className="absolute inset-x-0 top-6 bottom-0 bg-gradient-to-b from-[#09111E]/22 dark:from-[#050A14]/40 aurora:from-[#031116]/45 via-blue-500/[0.04] aurora:via-teal-500/[0.07] to-transparent pointer-events-none"
        />

        {/* Reverse-scrolling parallax silhouette wave */}
        <motion.div
          style={{ x: reverseParallaxX }}
          aria-hidden="true"
          className="absolute inset-y-0 -inset-x-[8%] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,0 L1440,0 L1440,74 C1120,24 810,104 470,50 C250,14 115,64 0,46 Z"
              className="fill-blue-600/10 dark:fill-indigo-400/12 aurora:fill-teal-400/16"
            />
          </svg>
        </motion.div>

        {/* Primary sculpted wave leaving VideoReelsSection seamlessly */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={`crest-exit-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="25%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="50%" stopColor="currentColor" stopOpacity="0.9" />
              <stop offset="75%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,-1 L1440,-1 L1440,56 C1170,98 860,18 510,66 C260,100 115,66 0,42 Z"
            className="fill-[#09111E] dark:fill-[#050A14] aurora:fill-[#031116]"
          />
          <path
            d="M0,42 C115,66 260,100 510,66 C860,18 1170,98 1440,56"
            fill="none"
            stroke={`url(#crest-exit-${gradId})`}
            strokeWidth="1.6"
            className="text-blue-500/55 dark:text-sky-400/65 aurora:text-emerald-400/65"
          />
          <path
            d="M0,42 C115,66 260,100 510,66 C860,18 1170,98 1440,56"
            fill="none"
            pathLength={100}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="text-blue-500/85 dark:text-sky-300/90 aurora:text-emerald-300 animate-crest-flow"
          />
        </svg>

        {/* Interactive page-down scroll cascade anchor */}
        <div className="relative z-10 h-full flex items-center justify-center pt-3 px-4">
          <motion.button
            type="button"
            onClick={handleJump}
            aria-label={ariaLabel}
            whileHover={{ y: 3, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="group inline-flex items-center gap-2.5 px-4 py-2 min-h-[40px] rounded-lg bg-white/95 dark:bg-slate-900/95 aurora:bg-[#072128]/95 text-slate-900 dark:text-slate-100 aurora:text-cyan-50 border border-slate-200/90 dark:border-slate-700/80 aurora:border-teal-600/70 hover:border-blue-500 dark:hover:border-sky-400 aurora:hover:border-emerald-400 shadow-md hover:shadow-lg backdrop-blur-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400 transition-all"
          >
            <span className="flex flex-col -space-y-1.5" aria-hidden="true">
              <ChevronDown className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 aurora:text-emerald-300 animate-chevron-cascade-a" />
              <ChevronDown className="w-3.5 h-3.5 text-blue-500/75 dark:text-sky-300/75 aurora:text-teal-300/80 animate-chevron-cascade-b" />
            </span>
            <span>{actionLabel}</span>
          </motion.button>
        </div>
      </div>
    );
  }

  if (variant === 'footer-horizon') {
    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        data-testid="section-transition-footer"
        className="relative w-full h-14 sm:h-16 overflow-hidden select-none -mb-px"
      >
        <motion.div
          style={{ x: parallaxX }}
          className="absolute inset-y-0 -inset-x-[8%] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path
              d="M0,48 C360,12 720,66 1080,26 C1260,8 1365,34 1440,26 L1440,80 L0,80 Z"
              className="fill-blue-500/[0.07] dark:fill-sky-400/[0.08] aurora:fill-emerald-400/[0.12]"
            />
          </svg>
        </motion.div>

        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={`crest-footer-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="28%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="50%" stopColor="currentColor" stopOpacity="0.8" />
              <stop offset="72%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,56 C380,14 740,58 1120,24 C1280,10 1375,30 1440,38 L1440,81 L0,81 Z"
            className="fill-[#FFFDF8]/95 dark:fill-[#080C15] aurora:fill-[#031014]"
          />
          <path
            d="M0,56 C380,14 740,58 1120,24 C1280,10 1375,30 1440,38"
            fill="none"
            stroke={`url(#crest-footer-${gradId})`}
            strokeWidth="1.4"
            className="text-slate-300 dark:text-sky-500/40 aurora:text-emerald-400/50"
          />
          <path
            d="M0,56 C380,14 740,58 1120,24 C1280,10 1375,30 1440,38"
            fill="none"
            pathLength={100}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-blue-500/65 dark:text-sky-400/75 aurora:text-emerald-300/85 animate-crest-flow"
          />
        </svg>
      </div>
    );
  }

  // Default 'editorial' seam bridge between standard light/dark/aurora content bands
  return (
    <div
      ref={containerRef}
      data-testid="section-transition-editorial"
      className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Scroll-expanding center horizon filament */}
      <motion.div
        style={{ scaleX: lineScaleX, opacity: veilOpacity }}
        aria-hidden="true"
        className="absolute inset-x-4 sm:inset-x-6 lg:inset-x-8 h-px origin-center bg-gradient-to-r from-transparent via-slate-300/90 dark:via-slate-700/90 aurora:via-teal-600/70 to-transparent pointer-events-none"
      />

      {/* Animated gliding meridian pulse */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 sm:inset-x-6 lg:inset-x-8 h-px overflow-hidden pointer-events-none"
      >
        <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-blue-500/70 dark:via-sky-400/75 aurora:via-emerald-400/85 to-transparent animate-seam-sweep" />
      </div>

      {/* Interactive page-down scroll trigger */}
      <motion.button
        type="button"
        onClick={handleJump}
        aria-label={ariaLabel}
        whileHover={{ y: 2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[36px] rounded-lg bg-white/95 dark:bg-slate-900/95 aurora:bg-[#072026]/95 text-slate-700 dark:text-slate-200 aurora:text-teal-100 border border-slate-200/90 dark:border-slate-800 aurora:border-teal-700/75 hover:border-blue-500 dark:hover:border-sky-400 aurora:hover:border-emerald-400 hover:text-blue-600 dark:hover:text-sky-300 aurora:hover:text-emerald-300 shadow-xs hover:shadow-md backdrop-blur-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400 transition-colors"
      >
        <span className="flex flex-col -space-y-1.5" aria-hidden="true">
          <ChevronDown className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 aurora:text-emerald-300 animate-chevron-cascade-a" />
          <ChevronDown className="w-3.5 h-3.5 text-blue-500/70 dark:text-sky-300/70 aurora:text-teal-300/75 animate-chevron-cascade-b" />
        </span>
        <span>{actionLabel}</span>
      </motion.button>
    </div>
  );
}
