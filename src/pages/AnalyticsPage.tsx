import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '../lib/api';
import { Card, Loader } from '../components';
import type { ApiEnvelope, FastestRouteRow } from '../types';

export function AnalyticsPage() {
  const { data, isFetching } = useQuery({
    queryKey: ['top-fastest'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<FastestRouteRow[]>>('/analytics/top-fastest', {
        params: { limit: 5, excludeBlocked: true },
      });
      return data.data;
    },
    refetchInterval: 5_000,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Top-5 fastest routes</h1>
        <p className="text-sm text-slate-400 mt-1">
          Indexed Mongo aggregation, cached in-process for 30s. Auto-refreshes every 5s in the UI.
        </p>
      </header>

      <Card className="p-2 sm:p-3">
        {!data && (
          <div className="p-10 grid place-items-center">
            <Loader size="lg" vertical label="Loading leaderboard…" />
          </div>
        )}
        {(data ?? []).map((r, i) => {
          const rankColors = ['from-amber-300 to-amber-500', 'from-slate-300 to-slate-500', 'from-orange-400 to-orange-600'];
          const grad = rankColors[i] ?? 'from-accent-400 to-accent-600';
          return (
            <motion.div
              key={r.routeId}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 sm:gap-5 p-3 sm:p-4 rounded-xl hover:bg-white/[0.03] transition"
            >
              <div
                className={`shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${grad} grid place-items-center text-ink-900 font-bold text-lg shadow-glow`}
              >
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-base sm:text-lg">
                  <span className="text-slate-200">{r.fromCode}</span>
                  <span className="text-slate-600 mx-2">→</span>
                  <span className="text-slate-200">{r.toCode}</span>
                </div>
                <div className="text-[11px] text-slate-500 flex gap-3 mt-0.5">
                  <span>{r.distanceKm} km</span>
                  <span>traffic {r.trafficFactor.toFixed(2)}×</span>
                  <span>reliability {Math.round(r.reliability * 100)}%</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl sm:text-2xl font-semibold tabular-nums text-accent-300">
                  {Math.round(r.effectiveTravelMinutes)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500">minutes</div>
              </div>
            </motion.div>
          );
        })}

        {data?.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">No routes available.</div>
        )}
      </Card>

      <div className="text-[11px] text-slate-600 flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full ${isFetching ? 'bg-accent-400 animate-pulse-glow' : 'bg-slate-700'}`} />
        {isFetching ? 'Refreshing…' : 'Cached · auto-refresh every 5s'}
      </div>
    </div>
  );
}
