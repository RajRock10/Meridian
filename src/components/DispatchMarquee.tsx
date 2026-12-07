import { Radio } from 'lucide-react';
import type { NewsItem } from '../types/news';

interface DispatchMarqueeProps {
  items: NewsItem[];
  onOpenStory: (item: NewsItem) => void;
}

export function DispatchMarquee({ items, onOpenStory }: DispatchMarqueeProps) {
  const tickerItems = items.slice(0, 8);
  if (tickerItems.length === 0) return null;

  return (
    <section
      aria-label="Meridian Press live headline ticker"
      className="marquee-pause relative bg-[#FFFDF8]/92 dark:bg-slate-900/75 aurora:bg-[#071D23]/85 overflow-hidden transition-colors duration-300"
    >
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/75 dark:via-slate-700/75 aurora:via-teal-600/60 to-transparent"
      />
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4 h-11">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 aurora:text-emerald-300 whitespace-nowrap shrink-0 pr-3 border-r border-slate-200/80 dark:border-slate-800 aurora:border-teal-800/70">
          <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Meridian Press</span>
        </span>

        <div className="flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div className="animate-marquee items-center gap-6">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex items-center gap-6 shrink-0"
              >
                {tickerItems.map((item) => (
                  <button
                    key={`${dupIndex}-${item.id}`}
                    type="button"
                    tabIndex={dupIndex === 1 ? -1 : 0}
                    onClick={() => onOpenStory(item)}
                    className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 aurora:text-teal-100/90 hover:text-blue-600 dark:hover:text-sky-300 aurora:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 aurora:focus-visible:ring-emerald-400/70 rounded-sm px-1"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white aurora:text-cyan-50">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="max-w-[280px] truncate">{item.title}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-slate-300/75 dark:via-slate-700/75 aurora:via-teal-600/60 to-transparent overflow-hidden"
      >
        <div className="w-1/4 h-full bg-gradient-to-r from-transparent via-blue-500/60 dark:via-sky-400/65 aurora:via-emerald-400/75 to-transparent animate-seam-sweep" />
      </div>
    </section>
  );
}
