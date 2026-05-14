import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { disconnectSocket } from '../../lib/socket';
import { useAuth } from '../../store/auth';
import { Button, Chip } from '../atoms';
import { BrandMark } from '../molecules';
import { NavSidebar, type NavSection } from '../organisms';

const NAV_SECTIONS: NavSection[] = [
  {
    id: 'ops',
    title: 'Operations',
    items: [
      {
        to: '/',
        label: 'Live Dashboard',
        hint: 'Realtime delivery feed',
        icon: 'M3 12 12 3l9 9M5 10v10h14V10',
      },
      {
        to: '/optimizer',
        label: 'Route Optimizer',
        hint: 'Dijkstra · K-shortest paths',
        icon: 'M4 6h16M4 12h10M4 18h6',
      },
      {
        to: '/traffic',
        label: 'Traffic Console',
        hint: 'Apply traffic · block roads',
        icon: 'M12 2v20M5 5l14 14M5 19 19 5',
      },
    ],
  },
  {
    id: 'insights',
    title: 'Network Insights',
    items: [
      {
        to: '/cycles',
        label: 'Cycle Inspector',
        hint: 'Detect circular routes',
        icon: 'M21 12a9 9 0 1 1-3-6.7',
      },
      {
        to: '/analytics',
        label: 'Fastest Routes',
        hint: 'Top-5 live leaderboard',
        icon: 'M4 19V5m6 14V9m6 10v-7m6 7V13',
      },
    ],
  },
];

export function AppLayout() {
  const { user, clear } = useAuth();
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const [open, setOpen] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    mainScrollRef.current?.scrollTo(0, 0);
  }, [routerLocation.pathname]);

  const handleLogout = () => {
    disconnectSocket();
    clear();
    navigate('/login', { replace: true });
  };

  return (
    <div className="h-screen h-[100dvh] flex flex-col lg:flex-row overflow-hidden">
      <header className="lg:hidden flex items-center justify-between gap-3 px-4 py-3 border-b border-white/5 bg-ink-900/80 backdrop-blur-md shrink-0">
        <BrandMark />
        <div className="flex items-center gap-2">
          <Chip className="hidden sm:inline-flex">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-green animate-pulse-glow" />
            Live
          </Chip>
          <Button
            variant="ghost"
            size="sm"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
            className="!px-2.5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              )}
            </svg>
          </Button>
        </div>
      </header>

      <NavSidebar
        sections={NAV_SECTIONS}
        open={open}
        user={user ?? undefined}
        onLogout={handleLogout}
        onClose={() => setOpen(false)}
      />

      <main className="flex-1 min-w-0 min-h-0 lg:h-screen flex flex-col">
        <header className="hidden lg:flex items-center justify-between px-8 py-4 border-b border-white/5 bg-ink-900/40 backdrop-blur-md shrink-0">
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">
            NESA Logistics · Command Center
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Chip>
              <span className="w-1.5 h-1.5 rounded-full bg-signal-green animate-pulse-glow" />
              Live
            </Chip>
            <span className="font-mono text-slate-400 truncate max-w-[18rem]">{user?.email}</span>
          </div>
        </header>

        <div ref={mainScrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <motion.div
            key={routerLocation.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto"
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
