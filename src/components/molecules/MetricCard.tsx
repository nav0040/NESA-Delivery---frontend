import { Card } from '../atoms';

interface MetricCardProps {
  label: string;
  value: string;
  accent?: string;
}

export function MetricCard({ label, value, accent }: MetricCardProps) {
  return (
    <Card className="p-4">
      <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className={`mt-1.5 text-xl font-semibold tabular-nums ${accent ?? ''}`}>{value}</div>
    </Card>
  );
}
