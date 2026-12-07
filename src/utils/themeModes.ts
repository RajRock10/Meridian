export type ThemeMode = 'daylight' | 'midnight' | 'aurora';

export interface ThemeModeConfig {
  id: ThemeMode;
  label: string;
  tagline: string;
  isDark: boolean;
  progressGradient: string;
  swatchClass: string;
}

export const THEME_MODE_ORDER: ThemeMode[] = ['daylight', 'midnight', 'aurora'];

export const THEME_MODES: Record<ThemeMode, ThemeModeConfig> = {
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    tagline: 'Sunlit Amber & Warm Ivory',
    isDark: false,
    progressGradient: 'from-amber-500 via-orange-500 to-blue-600',
    swatchClass: 'bg-gradient-to-br from-amber-200 via-yellow-100 to-orange-200 border-amber-400/80',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    tagline: 'Obsidian & Cobalt',
    isDark: true,
    progressGradient: 'from-blue-500 via-indigo-500 to-rose-500',
    swatchClass: 'bg-gradient-to-br from-slate-950 via-indigo-900 to-blue-600 border-indigo-400/70',
  },
  aurora: {
    id: 'aurora',
    label: 'Aurora',
    tagline: 'Boreal Emerald & Cyan',
    isDark: true,
    progressGradient: 'from-emerald-400 via-cyan-400 to-violet-400',
    swatchClass: 'bg-gradient-to-br from-emerald-950 via-teal-600 to-cyan-400 border-emerald-400/70',
  },
};

export function parseStoredTheme(raw: string | null | undefined, prefersDark: boolean = false): ThemeMode {
  if (raw === 'daylight' || raw === 'light') return 'daylight';
  if (raw === 'midnight' || raw === 'dark') return 'midnight';
  if (raw === 'aurora') return 'aurora';
  return prefersDark ? 'midnight' : 'daylight';
}

export function getNextThemeMode(current: ThemeMode): ThemeMode {
  const idx = THEME_MODE_ORDER.indexOf(current);
  if (idx === -1) return 'daylight';
  return THEME_MODE_ORDER[(idx + 1) % THEME_MODE_ORDER.length];
}

export function applyThemeToDocument(mode: ThemeMode, root: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null): void {
  if (!root) return;
  const config = THEME_MODES[mode];
  root.setAttribute('data-theme', mode);
  if (config.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
