import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface FeatureCardProps {
  title: string;
  desc: string;
  category?: string;
  to?: string;
}

export function FeatureCard({ title, desc, category, to }: FeatureCardProps) {
  const inner = (
    <motion.div
      whileHover={to ? { y: -2 } : undefined}
      className={`card p-5 h-full flex flex-col ${
        to ? 'cursor-pointer hover:border-accent-400/30 transition-colors' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        {category ? (
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            {category}
          </span>
        ) : (
          <span aria-hidden />
        )}
        {to && (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-slate-500 shrink-0 mt-0.5"
          >
            <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <div className="text-base font-medium tracking-tight">{title}</div>
      <div className="text-sm text-slate-400 mt-1.5 leading-relaxed">{desc}</div>
    </motion.div>
  );
  return to ? (
    <Link to={to} className="block h-full">
      {inner}
    </Link>
  ) : (
    inner
  );
}
