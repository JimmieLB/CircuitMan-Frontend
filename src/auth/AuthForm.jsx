import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { go } from './Root';

export default function AuthForm({ mode }) {
  const register = mode === 'register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setError(error.message);
    // With email confirmation on, sign-up succeeds but there's no session yet.
    if (register && !data.session) setInfo('Check your email for a confirmation link, then log in.');
    // Otherwise onAuthStateChange swaps in the simulator.
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
        <label>Email
          <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" required minLength={6} autoComplete={register ? 'new-password' : 'current-password'}
            value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {info && <p className="auth-info">{info}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Sign up' : 'Log in'}</button>
        <p className="muted">
          {register ? 'Already have an account? ' : 'New here? '}
          <button type="button" className="link" onClick={() => go(register ? 'login' : 'register')}>{register ? 'Log in' : 'Sign up'}</button>
          {' · '}<button type="button" className="link" onClick={() => go('')}>Home</button>
        </p>
      </form>
    </div>
  );
}
