import type { HTMLAttributes, ReactNode } from 'react';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  children?: ReactNode;
}

const TONE: Record<Tone, string> = {
  neutral: 'bg-white/5 text-slate-300 border border-white/10',
  success: 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/30',
  warning: 'bg-amber-500/10 text-amber-300 border border-amber-400/30',
  danger: 'bg-signal-red/15 text-signal-red border border-signal-red/30',
  info: 'bg-accent-500/10 text-accent-300 border border-accent-400/30',
};

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn('badge', TONE[tone], className)} {...rest}>
      {children}
    </span>
  );
}
