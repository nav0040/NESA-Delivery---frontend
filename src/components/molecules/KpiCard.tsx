import { motion } from 'framer-motion';

interface KpiCardProps {
  label: string;
  value: number | string;
  accent: string;
  suffix?: string;
}

export function KpiCard({ label, value, accent, suffix }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 sm:p-5 relative overflow-hidden"
    >
      <div
        className={`absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br ${accent} opacity-20 blur-2xl`}
      />
      <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className="mt-2 text-3xl sm:text-4xl font-semibold tabular-nums">
        {value}
        {suffix ? <span className="text-base text-slate-500 ml-1">{suffix}</span> : null}
      </div>
    </motion.div>
  );
}
