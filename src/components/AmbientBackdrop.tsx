import { AnimatePresence, motion } from 'motion/react';
import type { ThemeMode } from '../utils/themeModes';

interface AmbientBackdropProps {
  themeMode: ThemeMode;
}

interface BackdropPalette {
  baseBg: string;
  orbPrimary: string;
  orbSecondary: string;
  orbAccent: string;
  ribbonGradient: string;
  gridColor: string;
}

const BACKDROP_PALETTES: Record<ThemeMode, BackdropPalette> = {
  daylight: {
    baseBg: 'bg-[#FBF7EE]',
    orbPrimary: 'radial-gradient(circle at center, rgba(245, 158, 11, 0.16) 0%, rgba(251, 191, 36, 0.08) 44%, transparent 72%)',
    orbSecondary: 'radial-gradient(circle at center, rgba(249, 115, 22, 0.14) 0%, rgba(251, 146, 60, 0.07) 45%, transparent 72%)',
    orbAccent: 'radial-gradient(circle at center, rgba(234, 179, 8, 0.14) 0%, rgba(245, 158, 11, 0.06) 45%, transparent 72%)',
    ribbonGradient:
      'linear-gradient(115deg, transparent 12%, rgba(251, 191, 36, 0.12) 40%, rgba(249, 115, 22, 0.08) 60%, transparent 88%)',
    gridColor: 'rgba(120, 53, 15, 0.04)',
  },
  midnight: {
    baseBg: 'bg-[#060A14]',
    orbPrimary: 'radial-gradient(circle at center, rgba(37, 99, 235, 0.28) 0%, rgba(29, 78, 216, 0.12) 45%, transparent 72%)',
    orbSecondary: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.22) 0%, rgba(79, 70, 229, 0.10) 45%, transparent 72%)',
    orbAccent: 'radial-gradient(circle at center, rgba(225, 29, 72, 0.14) 0%, rgba(190, 18, 60, 0.05) 45%, transparent 72%)',
    ribbonGradient:
      'linear-gradient(115deg, transparent 15%, rgba(59, 130, 246, 0.12) 42%, rgba(99, 102, 241, 0.10) 60%, transparent 85%)',
    gridColor: 'rgba(148, 163, 184, 0.055)',
  },
  aurora: {
    baseBg: 'bg-[#041317]',
    orbPrimary: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.28) 0%, rgba(20, 184, 166, 0.14) 45%, transparent 72%)',
    orbSecondary: 'radial-gradient(circle at center, rgba(6, 182, 212, 0.25) 0%, rgba(14, 165, 233, 0.10) 45%, transparent 72%)',
    orbAccent: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.18) 0%, rgba(52, 211, 153, 0.08) 45%, transparent 72%)',
    ribbonGradient:
      'linear-gradient(120deg, transparent 10%, rgba(16, 185, 129, 0.16) 35%, rgba(6, 182, 212, 0.14) 55%, rgba(139, 92, 246, 0.10) 72%, transparent 90%)',
    gridColor: 'rgba(45, 212, 191, 0.065)',
  },
};

export function AmbientBackdrop({ themeMode }: AmbientBackdropProps) {
  const palette = BACKDROP_PALETTES[themeMode];

  return (
    <div
      aria-hidden="true"
      data-testid="ambient-backdrop"
      data-backdrop-mode={themeMode}
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-500 ${palette.baseBg}`}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={themeMode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          {/* Subtle architectural dot/grid texture */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(${palette.gridColor} 1px, transparent 1px)`,
              backgroundSize: '28px 28px',
            }}
          />

          {/* Top-left ambient light field */}
          <div
            className="absolute -top-48 -left-40 w-[760px] h-[760px] rounded-full animate-orb-a"
            style={{ background: palette.orbPrimary }}
          />

          {/* Bottom-right ambient light field */}
          <div
            className="absolute -bottom-56 -right-32 w-[800px] h-[800px] rounded-full animate-orb-b"
            style={{ background: palette.orbSecondary }}
          />

          {/* Center-right editorial highlight glow */}
          <div
            className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full animate-orb-c"
            style={{ background: palette.orbAccent }}
          />

          {/* Sweeping atmospheric horizon ribbon */}
          <div
            className="absolute -inset-x-32 top-16 h-[440px] animate-aurora-sweep"
            style={{ background: palette.ribbonGradient }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
