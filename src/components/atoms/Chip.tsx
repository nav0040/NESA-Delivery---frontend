import type { HTMLAttributes, ReactNode } from 'react';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function Chip({ className, children, ...rest }: ChipProps) {
  return (
    <span className={cn('chip', className)} {...rest}>
      {children}
    </span>
  );
}
