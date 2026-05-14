import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '../lib/api';
import { getSocket } from '../lib/socket';
import { useAuth } from '../store/auth';
import { Badge, Button, Card, HubSelect, Input, Loader, Tooltip } from '../components';
import type { ApiEnvelope, Hub, RouteRow } from '../types';

export function TrafficPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const canMutate = user?.role === 'admin' || user?.role === 'operator';

  const { data: routes, isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<RouteRow[]>>('/routes', { params: { limit: 500 } });
      return data.data;
    },
  });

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

  const codeToHub = useMemo(() => {
    const m: Record<string, Hub> = {};
    for (const h of hubs ?? []) m[h.code] = h;
    return m;
  }, [hubs]);

  const [filter, setFilter] = useState('');
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');
  const [flashing, setFlashing] = useState<Record<string, number>>({});

  useEffect(() => {
    const socket = getSocket();
    const handler = (p: { routeId: string }) => {
      setFlashing((f) => ({ ...f, [p.routeId]: Date.now() }));
      setTimeout(() => qc.invalidateQueries({ queryKey: ['routes'] }), 200);
    };
    socket.on('route:updated', handler);
    return () => {
      socket.off('route:updated', handler);
    };
  }, [qc]);

  const trafficMutation = useMutation({
    mutationFn: async ({ id, factor }: { id: string; factor: number }) => {
      const { data } = await api.patch<ApiEnvelope<RouteRow>>(`/routes/${id}/traffic`, {
        trafficFactor: factor,
      });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routes'] }),
  });

  const blockMutation = useMutation({
    mutationFn: async ({ id, blocked }: { id: string; blocked: boolean }) => {
      const { data } = await api.patch<ApiEnvelope<RouteRow>>(`/routes/${id}/block`, {
        isBlocked: blocked,
      });
      return data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['routes'] }),
  });

  const filtered = useMemo(() => {
    if (!routes) return [];
    const q = filter.trim().toUpperCase();
    return routes.filter((r) => {
      if (fromFilter && r.fromCode !== fromFilter) return false;
      if (toFilter && r.toCode !== toFilter) return false;
      if (!q) return true;
      return (
        r.fromCode.includes(q) ||
        r.toCode.includes(q) ||
        `${r.fromCode}-${r.toCode}`.includes(q)
      );
    });
  }, [routes, filter, fromFilter, toFilter]);

  const hasActiveFilters = !!(filter || fromFilter || toFilter);
  const resetFilters = () => {
    setFilter('');
    setFromFilter('');
    setToFilter('');
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Traffic console</h1>
          <p className="text-sm text-slate-400 mt-1">
            Mutating a route fires a typed event over Socket.IO; every subscribed delivery recomputes.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <HubSelect
            label="From"
            value={fromFilter}
            onChange={setFromFilter}
            hubs={sortedHubs}
            placeholder="Any"
            compact
            className="w-36 sm:w-40"
          />
          <HubSelect
            label="To"
            value={toFilter}
            onChange={setToFilter}
            hubs={sortedHubs}
            placeholder="Any"
            compact
            className="w-36 sm:w-40"
          />
          <Input
            compact
            className="w-full sm:w-48"
            placeholder="Search (e.g. BLR-DEL)"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Reset
            </Button>
          )}
        </div>
      </header>

      {!canMutate && (
        <Card className="p-4 border-amber-400/30 text-amber-300 text-sm">
          You're signed in as <span className="font-mono">{user?.role}</span> — mutations require{' '}
          <span className="font-mono">operator</span> or <span className="font-mono">admin</span>{' '}
          role.
        </Card>
      )}

      {isLoading && (
        <Card className="p-10 grid place-items-center">
          <Loader size="lg" vertical label="Loading routes…" />
        </Card>
      )}

      {!isLoading && filtered.length === 0 && (
        <Card className="p-6 text-slate-500 text-sm flex items-center justify-between gap-3 flex-wrap">
          <span>No routes match the current filters.</span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((r) => {
          const flashed = !!flashing[r._id] && Date.now() - flashing[r._id]! < 1500;
          return (
            <motion.div
              key={r._id}
              layout
              className={`card p-4 relative overflow-hidden ${
                r.isBlocked ? 'border-signal-red/30' : flashed ? 'border-accent-400/40' : ''
              }`}
            >
              {flashed && <div className="absolute inset-0 shimmer pointer-events-none" />}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm flex items-center gap-1.5 flex-wrap">
                    <Tooltip
                      content={hubTooltip(codeToHub[r.fromCode])}
                      className="text-slate-200 underline decoration-dotted decoration-slate-700 underline-offset-[3px] cursor-help focus:outline-none focus-visible:decoration-accent-400"
                    >
                      {r.fromCode}
                    </Tooltip>
                    <span className="text-slate-600">→</span>
                    <Tooltip
                      content={hubTooltip(codeToHub[r.toCode])}
                      className="text-slate-200 underline decoration-dotted decoration-slate-700 underline-offset-[3px] cursor-help focus:outline-none focus-visible:decoration-accent-400"
                    >
                      {r.toCode}
                    </Tooltip>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {r.distanceKm} km · {r.baseTravelMinutes} min base
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {r.isBlocked ? (
                    <Badge tone="danger">Blocked</Badge>
                  ) : (
                    <Badge tone="success">Open</Badge>
                  )}
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">
                    rel {Math.round(r.reliability * 100)}%
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] uppercase tracking-wider text-slate-500">
                    Traffic factor
                  </label>
                  <span
                    className={`text-sm font-mono ${
                      r.trafficFactor > 1.8
                        ? 'text-signal-red'
                        : r.trafficFactor > 1.3
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {r.trafficFactor.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={3}
                  step={0.05}
                  value={r.trafficFactor}
                  disabled={!canMutate || r.isBlocked}
                  onChange={(e) =>
                    trafficMutation.mutate({ id: r._id, factor: Number(e.target.value) })
                  }
                  className="w-full accent-accent-400"
                />
                <div className="text-[10px] flex justify-between text-slate-600 mt-0.5">
                  <span>free</span>
                  <span>moderate</span>
                  <span>severe</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <div className="text-slate-500">
                  Effective:{' '}
                  <span className="font-mono text-slate-300">{r.effectiveTravelMinutes} min</span>
                </div>
                <Button
                  variant={r.isBlocked ? 'ghost' : 'danger'}
                  size="sm"
                  disabled={!canMutate}
                  onClick={() => blockMutation.mutate({ id: r._id, blocked: !r.isBlocked })}
                >
                  {r.isBlocked ? 'Unblock' : 'Block'}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function hubTooltip(hub: Hub | undefined) {
  if (!hub) return null;
  return (
    <div className="leading-tight">
      <div className="font-medium text-slate-100">{hub.name}</div>
      {hub.city && hub.city !== hub.name && (
        <div className="text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
          {hub.city}
        </div>
      )}
    </div>
  );
}
