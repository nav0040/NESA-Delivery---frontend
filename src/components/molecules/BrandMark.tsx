interface BrandMarkProps {
  size?: 'sm' | 'md';
}

const SIZES = {
  sm: { box: 'w-9 h-9', icon: 20 },
  md: { box: 'w-11 h-11', icon: 22 },
} as const;

export function BrandMark({ size = 'sm' }: BrandMarkProps) {
  const s = SIZES[size];
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${s.box} rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 grid place-items-center shadow-glow`}
      >
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#05070d"
          strokeWidth="2.4"
        >
          <circle cx="6" cy="6" r="2.4" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="12" cy="18" r="2.4" />
          <path d="M6 6 L18 8 L12 18 Z" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="font-semibold tracking-tight">NESA</div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Logistics</div>
      </div>
    </div>
  );
}
