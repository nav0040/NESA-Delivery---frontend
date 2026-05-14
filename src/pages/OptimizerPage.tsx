import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../lib/api';
import { getSocket } from '../lib/socket';
import { Button, Card, Label, Loader } from '../components';
import { HubSelect, MetricCard } from '../components';
import type { ApiEnvelope, Hub, OptimizeBy, PathResult } from '../types';

const MODES: { value: OptimizeBy; label: string; desc: string }[] = [
  { value: 'balanced', label: 'Balanced', desc: 'Mix of time, fuel and distance' },
  { value: 'time', label: 'Fastest', desc: 'Minimize travel time' },
  { value: 'fuel', label: 'Cheapest', desc: 'Minimize fuel cost' },
  { value: 'distance', label: 'Shortest', desc: 'Minimize distance' },
];

export function OptimizerPage() {
  const { data: hubs } = useQuery({
    queryKey: ['hubs'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<Hub[]>>('/hubs', { params: { limit: 200 } });
      return data.data;
    },
  });

  const sortedHubs = useMemo(
    () => [...(hubs ?? [])].sort((a, b) => a.code.localeCompare(b.code)),
    [hubs],
  );

  const [from, setFrom] = useState('BLR');
  const [to, setTo] = useState('DEL');
  const [mode, setMode] = useState<OptimizeBy>('balanced');
  const [result, setResult] = useState<PathResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveBadge, setLiveBadge] = useState<string | null>(null);

  useEffect(() => {
    const socket = getSocket();
    const sub = () => socket.emit('delivery:subscribe', { from, to, optimizeBy: mode });
    if (socket.connected) sub();
    else socket.once('connect', sub);

    const handler = (payload: {
      result: PathResult | null;
      reason: string;
      from: string;
      to: string;
    }) => {
      if (payload.from !== from || payload.to !== to) return;
      if (payload.result) {
        setResult(payload.result);
        setLiveBadge(`Auto-recomputed · ${payload.reason}`);
        setTimeout(() => setLiveBadge(null), 4000);
      } else {
        setError('No available path after recompute');
      }
    };
    socket.on('route:recomputed', handler);
    return () => {
      socket.off('route:recomputed', handler);
      socket.emit('delivery:unsubscribe');
    };
  }, [from, to, mode]);

  async function optimize() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<ApiEnvelope<PathResult>>('/optimize', {
        params: { from, to, optimizeBy: mode },
      });
      setResult(data.data);
    } catch (err) {
      const e = err as { response?: { data?: { error?: { message?: string } } } };
      setError(e?.response?.data?.error?.message ?? 'Optimization failed');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Route optimizer</h1>
        <p className="text-sm text-slate-400 mt-1">
          Dijkstra over the live network. Subscribing to{' '}
          <span className="font-mono text-accent-300">
            {from} → {to}
          </span>{' '}
          automatically recomputes when traffic shifts.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <Card className="p-5 lg:p-6 space-y-5 lg:col-span-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>From</Label>
              <HubSelect value={from} onChange={setFrom} hubs={sortedHubs} />
            </div>
            <div>
              <Label>To</Label>
              <HubSelect value={to} onChange={setTo} hubs={sortedHubs} />
            </div>
          </div>

          <div>
            <Label>Optimize for</Label>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value)}
                  className={`text-left px-3 py-2.5 rounded-lg border transition ${
                    mode === m.value
                      ? 'bg-accent-500/15 border-accent-400/40 text-accent-200'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div className="text-sm font-medium">{m.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <Button onClick={optimize} disabled={loading || from === to} fullWidth>
            {loading ? (
              <Loader size="sm" label="Computing optimal path" />
            ) : (
              'Compute optimal route'
            )}
          </Button>
          {from === to && (
            <p className="text-xs text-amber-400">Choose different origin and destination.</p>
          )}
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {liveBadge && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="card px-4 py-2.5 border-accent-400/30 flex items-center gap-2 text-sm"
              >
                <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse-glow" />
                {liveBadge}
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <Card className="p-5 border-signal-red/30 text-signal-red text-sm">{error}</Card>
          )}

          {!result && !error && (
            <Card className="p-10 text-center text-slate-500">
              <div className="text-6xl mb-3 opacity-30">∴</div>
              <div className="text-sm">Pick origin & destination then run optimizer.</div>
            </Card>
          )}

          {result && (
            <motion.div
              key={result.path.join('-')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricCard
                  label="Total time"
                  value={`${result.totalTimeMin} min`}
                  accent="text-accent-300"
                />
                <MetricCard label="Distance" value={`${result.totalDistanceKm} km`} />
                <MetricCard label="Fuel cost" value={`₹${result.totalFuel}`} />
                <MetricCard label="Hops" value={`${result.hops}`} />
              </div>

              <Card className="p-5 lg:p-6">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-4">
                  Computed path
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {result.path.map((node, i) => (
                    <div key={`${node}-${i}`} className="flex items-center gap-2">
                      <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: i * 0.06 }}
                        className={`px-3 py-1.5 rounded-lg text-sm font-mono ${
                          i === 0 || i === result.path.length - 1
                            ? 'bg-accent-500/15 text-accent-200 border border-accent-400/30'
                            : 'bg-white/5 text-slate-200 border border-white/10'
                        }`}
                      >
                        {node}
                      </motion.div>
                      {i < result.path.length - 1 && (
                        <motion.svg
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.06 + 0.03 }}
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-slate-600"
                        >
                          <path
                            d="M5 12h14M13 6l6 6-6 6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </motion.svg>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-5 text-xs text-slate-500">
                  Total cost score:{' '}
                  <span className="text-slate-300 font-mono">{result.totalCost.toFixed(2)}</span>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
