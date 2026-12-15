import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <span className="brand" style={{ fontSize: '2rem' }}>Kindling</span>
      <h1 style={{ marginTop: '1rem' }}>{mode === 'login' ? 'Welcome back' : 'Start learning'}</h1>
      <p style={{ color: 'var(--muted)' }}>
        A tutor that adjusts to how you learn and remembers where you left off.
      </p>

      <form onSubmit={submit} className="card">
        {mode === 'register' && (
          <label>
            Name
            <input value={form.name} onChange={update('name')} required autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
        </label>
        <label>
          Password {mode === 'register' && <span>(8+ characters)</span>}
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            required
            minLength={mode === 'register' ? 8 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p>
        {mode === 'login' ? 'New here? ' : 'Already have an account? '}
        <button
          className="ghost"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
          }}
        >
          {mode === 'login' ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </div>
  );
}
