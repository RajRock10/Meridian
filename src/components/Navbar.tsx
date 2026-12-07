import { Moon, Sun, Waves } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { NewsCategory } from '../types/news';
import { getNextThemeMode, THEME_MODES, type ThemeMode } from '../utils/themeModes';

interface NavbarProps {
  themeMode: ThemeMode;
  onCycleTheme: () => void;
  onJumpCategory: (category: NewsCategory, sectionId: string) => void;
}

export function Navbar({ themeMode, onCycleTheme, onJumpCategory }: NavbarProps) {
  const currentConfig = THEME_MODES[themeMode];
  const nextConfig = THEME_MODES[getNextThemeMode(themeMode)];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFDF8]/84 dark:bg-[#060A14]/80 aurora:bg-[#041317]/82 backdrop-blur-lg border-b border-amber-200/65 dark:border-slate-800/80 aurora:border-teal-800/60 transition-colors duration-300">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        <a
          href="#top"
          aria-label="Your smart and no-fluff Guide to global affairs and tomorrow's tech — Scroll to top"
          className="group min-w-0 max-w-[235px] sm:max-w-[320px] md:max-w-[230px] lg:max-w-[310px] xl:max-w-none shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-400 rounded-md px-1 py-0.5 transition-colors"
        >
          <span className="block font-sans text-[11px] sm:text-xs xl:text-[13px] font-medium leading-[1.35] tracking-normal text-slate-600 dark:text-slate-300 aurora:text-teal-100/90 group-hover:text-blue-700 dark:group-hover:text-sky-300 aurora:group-hover:text-emerald-300 transition-colors xl:whitespace-nowrap">
            Your{' '}
            <span className="font-semibold text-slate-950 dark:text-white aurora:text-emerald-300">
              smart and no-fluff
            </span>{' '}
            Guide to global affairs and tomorrow&apos;s tech
          </span>
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-3.5 lg:gap-5 xl:gap-6 text-[13px] lg:text-sm font-medium text-slate-600 dark:text-slate-300 aurora:text-teal-100/85 shrink-0"
        >
          <a
            href="#headlines"
            onClick={(e) => {
              e.preventDefault();
              onJumpCategory('All', 'headlines');
            }}
            className="hover:text-blue-600 dark:hover:text-blue-400 aurora:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-blue-600 dark:hover:border-blue-400 aurora:hover:border-emerald-400"
          >
            Headlines
          </a>
          <a
            href="#for-you"
            className="hover:text-indigo-600 dark:hover:text-indigo-400 aurora:hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-indigo-600 dark:hover:border-indigo-400 aurora:hover:border-cyan-400"
          >
            For You
          </a>
          <a
            href="#video-reels"
            className="hover:text-rose-600 dark:hover:text-rose-400 aurora:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-rose-600 dark:hover:border-rose-400 aurora:hover:border-teal-400"
          >
            Video Reels
          </a>
          <a
            href="#headlines"
            onClick={(e) => {
              e.preventDefault();
              onJumpCategory('AI & Models', 'headlines');
            }}
            className="hover:text-teal-700 dark:hover:text-teal-300 aurora:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-teal-600 dark:hover:border-teal-400 aurora:hover:border-emerald-400"
          >
            Tech &amp; AI
          </a>
          <a
            href="#headlines"
            onClick={(e) => {
              e.preventDefault();
              onJumpCategory('World Affairs', 'headlines');
            }}
            className="hover:text-amber-700 dark:hover:text-amber-300 aurora:hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-600 dark:hover:border-amber-400 aurora:hover:border-cyan-400"
          >
            World
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCycleTheme}
            aria-label={`Color mode: ${currentConfig.label}. Switch to ${nextConfig.label} mode`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white aurora:bg-emerald-400 aurora:text-slate-950 aurora:hover:bg-emerald-300 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 aurora:focus-visible:ring-emerald-300"
          >
            <AnimatePresence mode="wait" initial={false}>
              {themeMode === 'daylight' && (
                <motion.span
                  key="daylight"
                  initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center"
                >
                  <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                </motion.span>
              )}
              {themeMode === 'midnight' && (
                <motion.span
                  key="midnight"
                  initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center"
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                </motion.span>
              )}
              {themeMode === 'aurora' && (
                <motion.span
                  key="aurora"
                  initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center"
                >
                  <Waves className="w-3.5 h-3.5 text-teal-950" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
            <span>{currentConfig.label} Mode</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
