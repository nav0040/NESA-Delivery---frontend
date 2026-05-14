import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { Button } from '../atoms';
import { BrandMark, UserCard } from '../molecules';

export interface NavItem {
  to: string;
  label: string;
  hint?: string;
  icon: string;
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

interface NavSidebarProps {
  sections: NavSection[];
  open: boolean;
  user?: { email?: string; role?: string };
  onLogout: () => void;
  onClose: () => void;
}

export function NavSidebar({ sections, open, user, onLogout, onClose }: NavSidebarProps) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 h-screen border-r border-white/5 bg-ink-900/70 backdrop-blur-md">
        <SidebarContent sections={sections} user={user} onLogout={onLogout} />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden fixed inset-0 z-40 bg-ink-900/70 backdrop-blur-sm"
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.aside
              key="nav-drawer"
              id="primary-nav"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 38 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[82vw] flex flex-col border-r border-white/10 bg-ink-900/95 backdrop-blur-xl"
            >
              <SidebarContent
                sections={sections}
                user={user}
                onLogout={onLogout}
                onClose={onClose}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({
  sections,
  user,
  onLogout,
  onClose,
}: {
  sections: NavSection[];
  user?: { email?: string; role?: string };
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2 px-5 py-5 border-b border-white/5 shrink-0">
        <BrandMark />
        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto !px-2 !py-1.5"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
            </svg>
          </Button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-6">
        {sections.map((section) => (
          <div key={section.id}>
            <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {section.title}
            </div>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `group flex items-start gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'bg-accent-500/15 text-accent-300 ring-1 ring-accent-400/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    }`
                  }
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="mt-0.5 shrink-0"
                  >
                    <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex-1 min-w-0 leading-tight">
                    <div className="truncate">{item.label}</div>
                    {item.hint && (
                      <div className="text-[10px] mt-0.5 text-slate-500 truncate group-hover:text-slate-400">
                        {item.hint}
                      </div>
                    )}
                  </div>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 shrink-0">
        <UserCard email={user?.email} role={user?.role} onLogout={onLogout} />
      </div>
    </>
  );
}
