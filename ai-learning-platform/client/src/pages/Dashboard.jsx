import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

export default function Dashboard() {
  const { token, user } = useAuth();
  const [progress, setProgress] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/progress', { token })
      .then((data) => setProgress(data.progress))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const nextUp = [...progress].sort((a, b) => a.mastery - b.mastery)[0];

  return (
    <>
      <h1>Hello, {user.name.split(' ')[0]}</h1>
      {nextUp ? (
        <p className="next">
          Next up: <strong>{nextUp.topic}</strong> is at {nextUp.mastery}% mastery.{' '}
          <Link to="/tutor">Work on it</Link>
        </p>
      ) : (
        <p className="next">
          No topics yet. <Link to="/tutor">Ask the tutor about something you want to learn.</Link>
        </p>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p style={{ color: 'var(--muted)' }}>Loading your progress…</p>}

      <div className="grid">
        {progress.map((item) => (
          <article className="card" key={item._id}>
            <h2 style={{ fontSize: '1.2rem' }}>{item.topic}</h2>
            <div className="bar" aria-label={`${item.mastery}% mastery`}>
              <span style={{ width: `${item.mastery}%` }} />
            </div>
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              {item.mastery}% mastery · {item.sessions} tutor session{item.sessions === 1 ? '' : 's'}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
