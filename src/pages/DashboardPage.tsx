import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { FeatureCard, KpiCard } from '../components';
import type { ApiEnvelope, Hub, RouteRow } from '../types';

function useHubs() {
  return useQuery({
    queryKey: ['hubs'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<Hub[]>>('/hubs', { params: { limit: 200 } });
      return data.data;
    },
  });
}

function useRoutes() {
  return useQuery({
    queryKey: ['routes'],
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<RouteRow[]>>('/routes', { params: { limit: 500 } });
      return data.data;
    },
  });
}

export function DashboardPage() {
  const hubs = useHubs();
  const routes = useRoutes();

  const stats = (() => {
    const r = routes.data ?? [];
    const blocked = r.filter((x) => x.isBlocked).length;
    const avgTraffic = r.length === 0 ? 0 : r.reduce((s, x) => s + x.trafficFactor, 0) / r.length;
    return {
      hubs: hubs.data?.length ?? 0,
      routes: r.length,
      blocked,
      avgTraffic: Math.round(avgTraffic * 100) / 100,
    };
  })();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Operations overview</h1>
          <p className="text-sm text-slate-400 mt-1">
            Live state of the delivery network. All numbers refresh as traffic and route events arrive.
          </p>
        </div>
        <Link to="/optimizer" className="btn-primary">
          Plan a delivery
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Active hubs" value={stats.hubs} accent="from-accent-400 to-accent-600" />
        <KpiCard label="Total routes" value={stats.routes} accent="from-indigo-400 to-indigo-600" />
        <KpiCard
          label="Blocked routes"
          value={stats.blocked}
          accent={
            stats.blocked > 0 ? 'from-signal-red to-rose-700' : 'from-emerald-400 to-emerald-700'
          }
        />
        <KpiCard
          label="Avg traffic factor"
          value={stats.avgTraffic}
          accent="from-amber-400 to-amber-600"
          suffix="×"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <FeatureCard
          to="/optimizer"
          category="Operations"
          title="Plan a delivery"
          desc="Pick any two hubs and let the optimizer weigh distance, fuel, travel time, traffic, and road reliability to return the best path."
        />
        <FeatureCard
          to="/traffic"
          category="Operations"
          title="Live traffic console"
          desc="Dial up traffic or close a road in a single click — every active delivery reroutes instantly on the driver's screen."
        />
        <FeatureCard
          to="/cycles"
          category="Network Insights"
          title="Cycle inspector"
          desc="Surface circular dependencies in the network so dispatch never sends a truck on a loop. Lists every affected hub and lane."
        />
        <FeatureCard
          to="/analytics"
          category="Network Insights"
          title="Fastest routes"
          desc="A live leaderboard of the quickest lanes by effective travel time — cached for speed, refreshed the moment traffic changes."
        />
      </div>
    </div>
  );
}
