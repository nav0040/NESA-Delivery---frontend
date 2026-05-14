import { motion } from 'framer-motion';

type Size = 'sm' | 'md' | 'lg';
type Tone = 'accent' | 'amber' | 'red';

export interface LoaderProps {
  size?: Size;
  tone?: Tone;
  label?: string;
  fullScreen?: boolean;
  vertical?: boolean;
  className?: string;
}

const SIZE: Record<Size, { box: number; ring: number; core: number; gap: string; text: string }> = {
  sm: { box: 18, ring: 7,  core: 2.4, gap: 'gap-2',   text: 'text-xs' },
  md: { box: 28, ring: 11, core: 3.4, gap: 'gap-2.5', text: 'text-sm' },
  lg: { box: 56, ring: 22, core: 6,   gap: 'gap-3',   text: 'text-sm' },
};

const TONE: Record<Tone, { stroke: string; core: string; glow: string; text: string }> = {
  accent: {
    stroke: 'rgba(34,211,238,0.85)',
    core: '#22d3ee',
    glow: '0 0 12px rgba(34,211,238,0.55)',
    text: 'text-accent-200',
  },
  amber: {
    stroke: 'rgba(251,191,36,0.9)',
    core: '#fbbf24',
    glow: '0 0 12px rgba(251,191,36,0.5)',
    text: 'text-amber-200',
  },
  red: {
    stroke: 'rgba(248,113,113,0.9)',
    core: '#f87171',
    glow: '0 0 12px rgba(248,113,113,0.5)',
    text: 'text-red-200',
  },
};

export function Loader({
  size = 'md',
  tone = 'accent',
  label,
  fullScreen = false,
  vertical = false,
  className = '',
}: LoaderProps) {
  const s = SIZE[size];
  const t = TONE[tone];
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const glyph = (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: s.box, height: s.box }}
      aria-hidden="true"
    >
      <motion.svg
        viewBox="0 0 28 28"
        width={s.box}
        height={s.box}
        style={{ filter: `drop-shadow(${t.glow})` }}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 1.6, ease: 'linear', repeat: Infinity }}
      >
        <circle
          cx="14"
          cy="14"
          r={s.ring}
          fill="none"
          stroke={t.stroke}
          strokeOpacity="0.25"
          strokeWidth="1.4"
        />
        <path
          d={`M 14,${14 - s.ring} A ${s.ring},${s.ring} 0 0 1 ${14 + s.ring},14`}
          fill="none"
          stroke={t.stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </motion.svg>

      <motion.span
        className="absolute inset-0 m-auto rounded-full"
        style={{
          width: s.core * 2,
          height: s.core * 2,
          background: t.core,
          boxShadow: t.glow,
        }}
        animate={reduced ? undefined : { scale: [1, 1.25, 1], opacity: [0.85, 1, 0.85] }}
        transition={
          reduced ? undefined : { duration: 1.4, ease: 'easeInOut', repeat: Infinity }
        }
      />
    </span>
  );

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label ?? 'Loading'}
      className={`inline-flex items-center ${vertical ? 'flex-col gap-2 text-center' : s.gap} ${className}`}
    >
      {glyph}
      {label && (
        <span className={`${s.text} ${t.text} font-medium tracking-tight`}>{label}</span>
      )}
    </div>
  );

  if (!fullScreen) return content;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink-900/70 backdrop-blur-sm"
      aria-modal="true"
    >
      <div className="flex flex-col items-center gap-3">
        <Loader size="lg" tone={tone} />
        {label && (
          <div className={`text-sm ${t.text} font-medium tracking-tight`}>{label}</div>
        )}
      </div>
    </div>
  );
}
