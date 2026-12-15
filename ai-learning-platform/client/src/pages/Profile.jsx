import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

export default function Profile() {
  const { token, user, updateUser } = useAuth();
  const [form, setForm] = useState({
    level: user.profile.level,
    learningStyle: user.profile.learningStyle,
    goals: user.profile.goals || '',
    interests: (user.profile.interests || []).join(', '),
  });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setStatus('');
    setError('');
    try {
      const data = await api('/auth/profile', {
        method: 'PUT',
        token,
        body: {
          level: form.level,
          learningStyle: form.learningStyle,
          goals: form.goals,
          interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
        },
      });
      updateUser(data.user);
      setStatus('Saved. The tutor will use these details from now on.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Your learning profile</h1>
      <p style={{ color: 'var(--muted)' }}>The tutor uses these details to tailor every explanation.</p>
      <form onSubmit={save} className="card" style={{ maxWidth: 560 }}>
        <label>
          Current level
          <select value={form.level} onChange={update('level')}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>
          How you learn best
          <select value={form.learningStyle} onChange={update('learningStyle')}>
            <option value="conversational">Conversation and analogies</option>
            <option value="visual">Visual descriptions</option>
            <option value="reading">Structured reading</option>
            <option value="hands-on">Examples and practice</option>
          </select>
        </label>
        <label>
          Goals
          <textarea rows={3} value={form.goals} onChange={update('goals')} placeholder="e.g. Pass my data structures exam in March" />
        </label>
        <label>
          Interests (comma separated)
          <input value={form.interests} onChange={update('interests')} placeholder="music, cooking, finance" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {status && <p role="status" style={{ color: 'var(--sage)' }}>{status}</p>}
        <button type="submit">Save profile</button>
      </form>
    </>
  );
}
