import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  compact?: boolean;
}

function cn(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { compact, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn('input', compact && '!py-1.5 !text-sm', className)}
      {...rest}
    />
  );
});
