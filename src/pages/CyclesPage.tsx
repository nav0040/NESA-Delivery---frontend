import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '../lib/api';
import { Button, Card, Loader } from '../components';
import type { ApiEnvelope, CycleReport } from '../types';

export function CyclesPage() {
  const { data, isFetching, refetch } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<CycleReport>>('/graph/cycles');
      return data.data;
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Cycle inspector</h1>
          <p className="text-sm text-slate-400 mt-1">
            DFS with 3-coloring. A gray → gray back-edge reveals a directed cycle.
          </p>
        </div>
        <Button variant="ghost" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? <Loader size="sm" label="Scanning graph" /> : 'Re-scan'}
        </Button>
      </header>

      {!data && (
        <Card className="p-10 grid place-items-center">
          <Loader size="lg" vertical label="Loading cycle report…" />
        </Card>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat
              label="Has cycle"
              value={data.hasCycle ? 'Yes' : 'No'}
              accent={data.hasCycle ? 'text-signal-red' : 'text-emerald-300'}
            />
            <Stat label="Cycles" value={`${data.cycles.length}`} />
            <Stat label="Affected hubs" value={`${data.affectedHubs.length}`} />
            <Stat label="Affected routes" value={`${data.affectedRoutes.length}`} />
          </div>

          {data.hasCycle ? (
            <div className="space-y-3">
              {data.cycles.map((cyc, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-4"
                >
                  <div className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-2">
                    Cycle #{i + 1}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {cyc.map((node, idx) => (
                      <div key={`${node}-${idx}`} className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md font-mono text-sm bg-signal-red/10 text-signal-red border border-signal-red/30">
                          {node}
                        </span>
                        {idx < cyc.length - 1 && (
                          <svg
                            width="12"
                            height="12"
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
                          </svg>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-emerald-300/80">
              <div className="text-5xl mb-3">✓</div>
              <div className="text-sm">No cycles detected in the current route graph.</div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <Card className="p-4">
      <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className={`mt-1.5 text-2xl font-semibold tabular-nums ${accent ?? ''}`}>{value}</div>
    </Card>
  );
}
