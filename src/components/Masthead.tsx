import { motion } from 'motion/react';

export function Masthead() {
  return (
    <div
      aria-label="Meridian Press publication masthead"
      className="relative z-20 overflow-hidden bg-[#FFFDF8]/78 dark:bg-[#060A14]/70 aurora:bg-[#031015]/75 backdrop-blur-md border-b border-amber-200/65 dark:border-slate-800/70 aurora:border-teal-800/50 transition-colors duration-300"
    >
      {/* Subtle centered celestial veil behind the masthead */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-[680px] h-28 rounded-full blur-3xl opacity-60 dark:opacity-45 aurora:opacity-60 bg-gradient-to-r from-amber-200/55 via-yellow-200/50 to-orange-200/50 dark:from-blue-600/20 dark:via-sky-500/25 dark:to-indigo-600/20 aurora:from-emerald-500/25 aurora:via-teal-400/25 aurora:to-cyan-500/25" />
      </div>

      <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-4 sm:pt-7 sm:pb-5 flex flex-col items-center text-center">
        {/* Symmetrical Prime Meridian crest & flanking hairline rules */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md flex items-center justify-center gap-3 sm:gap-4 mb-2"
        >
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-blue-600/70 dark:via-slate-700 dark:to-sky-400/75 aurora:via-teal-800 aurora:to-emerald-400/80"
          />

          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 text-blue-700 dark:text-sky-300 aurora:text-emerald-300"
          >
            <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.85" />
            <ellipse cx="16" cy="16" rx="5.2" ry="11.5" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.7" />
            <path d="M4.5 16h23" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.55" />
            <path d="M16 2.2v27.6" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.9" />
            <path
              d="M16 11.2l1.6 3.2 3.2 1.6-3.2 1.6-1.6 3.2-1.6-3.2-3.2-1.6 3.2-1.6 1.6-3.2Z"
              fill="currentColor"
              fillOpacity="0.9"
            />
          </svg>

          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300 to-blue-600/70 dark:via-slate-700 dark:to-sky-400/75 aurora:via-teal-800 aurora:to-emerald-400/80"
          />
        </motion.div>

        {/* Central Monumental Publication Name */}
        <motion.a
          href="#top"
          initial={{ opacity: 0, y: 8, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="group inline-block rounded-xl px-3 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400"
        >
          <span className="font-display block text-[2.35rem] sm:text-[3.35rem] lg:text-[4rem] font-bold leading-[1.02] tracking-[-0.028em] text-slate-950 dark:text-white aurora:text-white select-none">
            Meridian{' '}
            <span className="italic font-semibold bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-600 dark:from-sky-300 dark:via-blue-300 dark:to-indigo-300 aurora:from-emerald-300 aurora:via-teal-200 aurora:to-cyan-300 bg-clip-text text-transparent transition-opacity duration-200 group-hover:opacity-90">
              Press
            </span>
          </span>
        </motion.a>

        {/* Broadsheet Sculpted Double Horizon Rule */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scaleX: 0.7 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-2.5 sm:mt-3 w-full max-w-lg flex flex-col items-center gap-[3px]"
        >
          <div className="relative w-full h-[1.5px] bg-gradient-to-r from-transparent via-slate-400/85 dark:via-slate-500/80 aurora:via-teal-500/80 to-transparent overflow-hidden">
            <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-blue-600 dark:via-sky-300 aurora:via-emerald-300 to-transparent animate-seam-sweep" />
          </div>
          <div className="flex items-center justify-center w-3/4 gap-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-300/80 dark:to-slate-600/70 aurora:to-teal-700/80" />
            <span className="w-1.5 h-1.5 rotate-45 bg-blue-600/85 dark:bg-sky-300/90 aurora:bg-emerald-300/90 shrink-0" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-300/80 dark:to-slate-600/70 aurora:to-teal-700/80" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
