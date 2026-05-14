import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 10_000 },
  },
});

const root = ReactDOM.createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);

const boot = document.getElementById('boot-loader');
if (boot) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const MIN_DWELL_MS = reduced ? 0 : 2000;

  const hand = (): void => {
    boot.classList.add('is-hidden');
    const remove = (): void => boot.remove();
    if (reduced) remove();
    else boot.addEventListener('transitionend', remove, { once: true });
    window.setTimeout(remove, 1200);
  };

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const elapsed = performance.now();
      const wait = Math.max(0, MIN_DWELL_MS - elapsed);
      window.setTimeout(hand, wait);
    }),
  );
}
