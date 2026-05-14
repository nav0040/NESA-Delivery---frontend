import { io, type Socket } from 'socket.io-client';
import { useAuth } from '../store/auth';
import type { OptimizeBy, PathResult } from '../types';

interface ServerToClientEvents {
  'route:recomputed': (payload: {
    from: string;
    to: string;
    result: PathResult | null;
    reason: string;
  }) => void;
  'route:updated': (payload: {
    routeId: string;
    from: string;
    to: string;
    trafficFactor?: number;
    isBlocked?: boolean;
    reason: string;
  }) => void;
  'connection:ready': (payload: { userId: string; role: string }) => void;
}

interface ClientToServerEvents {
  'delivery:subscribe': (p: { from: string; to: string; optimizeBy?: OptimizeBy }) => void;
  'delivery:unsubscribe': () => void;
}

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

export function getSocket(): AppSocket {
  if (socket && socket.connected) return socket;
  const token = useAuth.getState().accessToken;
  socket = io('/ops', {
    path: '/socket.io',
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
