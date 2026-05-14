import { Select } from '../atoms';
import type { Hub } from '../../types';

interface HubSelectProps {
  value: string;
  onChange: (value: string) => void;
  hubs: Hub[];
  label?: string;
  placeholder?: string;
  compact?: boolean;
  className?: string;
}

export function HubSelect({
  value,
  onChange,
  hubs,
  label,
  placeholder,
  compact,
  className,
}: HubSelectProps) {
  const select = (
    <Select
      compact={compact}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {hubs.map((h) => (
        <option key={h.code} value={h.code}>
          {h.code} · {h.city ?? h.name}
        </option>
      ))}
    </Select>
  );

  if (!label) return select;

  return (
    <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500">
      {label}
      {select}
    </label>
  );
}
