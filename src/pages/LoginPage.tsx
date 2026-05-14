import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { BrandMark, Button, Card, Input, Label, Loader } from '../components';
import { useAuth } from '../store/auth';
import type { ApiEnvelope, AuthTokens } from '../types';

const QUICK = [
  { email: 'admin@nesa.io', password: 'Admin@12345', role: 'admin' },
  { email: 'operator@nesa.io', password: 'Operator@123', role: 'operator' },
  { email: 'driver@nesa.io', password: 'Driver@123', role: 'driver' },
];

export function LoginPage() {
  const [email, setEmail] = useState('admin@nesa.io');
  const [password, setPassword] = useState('Admin@12345');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setTokens = useAuth((s) => s.setTokens);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await api.post<ApiEnvelope<AuthTokens>>('/auth/login', {
        email,
        password,
      });
      setTokens(data.data);
      navigate('/', { replace: true });
    } catch (err) {
      const e = err as { response?: { data?: { error?: { message?: string } } } };
      setError(e?.response?.data?.error?.message ?? 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-accent-500/10 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[480px] h-[480px] rounded-full bg-indigo-500/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        <Card className="p-7 sm:p-8">
          <div className="flex items-center gap-3 mb-7">
            <BrandMark size="md" />
            <div className="ml-1">
              <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
              <p className="text-xs text-slate-500">Sign in to the NESA command center</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2"
              >
                {error}
              </motion.div>
            )}

            <Button type="submit" disabled={loading} fullWidth>
              {loading ? <Loader size="sm" label="Signing in…" /> : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5">
            <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500 mb-2.5">
              Quick demo accounts
            </div>
            <div className="grid grid-cols-3 gap-2">
              {QUICK.map((q) => (
                <button
                  key={q.email}
                  type="button"
                  onClick={() => {
                    setEmail(q.email);
                    setPassword(q.password);
                  }}
                  className="text-left p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition"
                >
                  <div className="text-[10px] uppercase tracking-wider text-accent-300 font-semibold">
                    {q.role}
                  </div>
                  <div className="text-xs font-mono text-slate-400 truncate">{q.email}</div>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
