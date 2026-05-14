import { forwardRef } from 'react';
import type { SelectHTMLAttributes } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  compact?: boolean;
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { compact, className, children, ...rest },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn('input', compact && '!py-1.5 !text-sm', className)}
      {...rest}
    >
      {children}
    </select>
  );
});
