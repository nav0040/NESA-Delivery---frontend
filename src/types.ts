export type UserRole = 'admin' | 'operator' | 'driver';

export type OptimizeBy = 'time' | 'fuel' | 'distance' | 'balanced';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface Hub {
  _id: string;
  code: string;
  name: string;
  city?: string;
  isActive: boolean;
  location?: { type: 'Point'; coordinates: [number, number] };
  createdAt: string;
  updatedAt: string;
}

export interface RouteRow {
  _id: string;
  fromCode: string;
  toCode: string;
  distanceKm: number;
  baseTravelMinutes: number;
  fuelCostPerKm: number;
  trafficFactor: number;
  isBlocked: boolean;
  reliability: number;
  effectiveTravelMinutes: number;
  updatedAt: string;
}

export interface PathResult {
  path: string[];
  totalCost: number;
  totalDistanceKm: number;
  totalTimeMin: number;
  totalFuel: number;
  hops: number;
  edges: { from: string; to: string; routeId: string }[];
}

export interface CycleReport {
  hasCycle: boolean;
  cycles: string[][];
  affectedHubs: string[];
  affectedRoutes: string[];
}

export interface FastestRouteRow {
  routeId: string;
  fromCode: string;
  toCode: string;
  distanceKm: number;
  baseTravelMinutes: number;
  trafficFactor: number;
  effectiveTravelMinutes: number;
  isBlocked: boolean;
  reliability: number;
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorEnvelope {
  error: { code: string; message: string; details?: unknown };
}
