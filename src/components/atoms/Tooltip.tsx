import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

type Placement = 'top' | 'bottom';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: Placement;
  delay?: number;
  className?: string;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 80,
  className,
}: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipId = useId();
  const timerRef = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement,
  });

  const computePos = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 8;
    const fitsAbove = rect.top > 56;
    const actual: Placement = placement === 'top' ? (fitsAbove ? 'top' : 'bottom') : 'bottom';
    const y = actual === 'top' ? rect.top - margin : rect.bottom + margin;
    const x = rect.left + rect.width / 2;
    setPos({ x, y, placement: actual });
  };

  const show = () => {
    if (!content) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      computePos();
      setOpen(true);
    }, delay);
  };

  const hide = () => {
    window.clearTimeout(timerRef.current);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const update = () => computePos();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const outerStyle: CSSProperties = {
    position: 'fixed',
    top: pos.y,
    left: pos.x,
    transform: `translate(-50%, ${pos.placement === 'top' ? '-100%' : '0%'})`,
    zIndex: 60,
    pointerEvents: 'none',
  };

  const arrowClasses =
    pos.placement === 'top'
      ? 'top-full -mt-1 border-r border-b'
      : 'bottom-full -mb-1 border-l border-t';

  return (
    <>
      <span
        ref={triggerRef}
        className={className}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        aria-describedby={open ? tipId : undefined}
        tabIndex={0}
      >
        {children}
      </span>
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && content && (
              <div key="tip" style={outerStyle}>
                <motion.div
                  role="tooltip"
                  id={tipId}
                  initial={{ opacity: 0, y: pos.placement === 'top' ? 4 : -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: pos.placement === 'top' ? 4 : -4, scale: 0.97 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="relative max-w-[260px] px-2.5 py-1.5 rounded-md bg-ink-900/95 border border-white/10 text-[11px] font-sans text-slate-100 shadow-soft backdrop-blur-md"
                >
                  {content}
                  <span
                    aria-hidden
                    className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-ink-900/95 border-white/10 ${arrowClasses}`}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
