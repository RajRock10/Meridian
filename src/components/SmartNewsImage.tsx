import { Newspaper } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SmartNewsImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  categoryLabel: string;
  className?: string;
}

export function SmartNewsImage({
  src,
  fallbackSrc,
  alt,
  categoryLabel,
  className = 'w-full h-full object-cover',
}: SmartNewsImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [failedAll, setFailedAll] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setFailedAll(false);
  }, [src, fallbackSrc]);

  if (failedAll) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-200 via-slate-100 to-blue-100 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 aurora:from-teal-900 aurora:via-teal-950 aurora:to-emerald-950 p-4 text-center"
      >
        <Newspaper className="w-7 h-7 text-slate-500 dark:text-slate-400 aurora:text-teal-300" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 aurora:text-cyan-100 line-clamp-2">
          {categoryLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc && fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setFailedAll(true);
        }
      }}
    />
  );
}
