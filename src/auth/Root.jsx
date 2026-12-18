import { lazy, Suspense, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { supabaseConfigured } from '../lib/supabase';
import Landing from './Landing';
import AuthForm from './AuthForm';
import './auth.css';

// The simulator (and OpenCV, the solver, ...) is only downloaded once someone is signed in.
const App = lazy(() => import('../App.jsx'));

const route = () => window.location.hash.replace(/^#\/?/, '') || '';
export const go = to => { window.location.hash = `/${to}`; };

export default function Root() {
  const { session, loading } = useAuth();
  const [page, setPage] = useState(route);
  useEffect(() => {
    const on = () => setPage(route());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // Signed in: the simulator is the only place to be.
  useEffect(() => { if (session && page !== 'app') go('app'); }, [session, page]);

  if (!supabaseConfigured) return (
    <div className="auth-page"><div className="auth-card">
      <h1>Setup needed</h1>
      <p className="muted">Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.local</code> and restart (see <code>.env.example</code>).</p>
    </div></div>
  );
  if (loading) return <div className="auth-page"><p className="muted">Loading…</p></div>;

  if (session) {
    return <Suspense fallback={<div className="auth-page"><p className="muted">Loading the simulator…</p></div>}><App /></Suspense>;
  }
  if (page === 'login') return <AuthForm mode="login" />;
  if (page === 'register') return <AuthForm mode="register" />;
  return <Landing />;   // anything else, including #/app, falls back to the landing page
}
